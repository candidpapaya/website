import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { z } from "zod";
import Razorpay from "razorpay";
import { sendOrderConfirmationEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

const orderItemSchema = z.object({
  productId: z.number(),
  quantity: z.number().min(1),
  selectedSize: z.string().default("Standard"),
  selectedColor: z.string().default("Natural"),
});

const createOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, "At least one item is required"),
  shippingAddress: z.object({
    firstName: z.string().min(1),
    lastName: z.string().min(1),
    email: z.string().email(),
    phone: z.string().min(10),
    street: z.string().min(1),
    city: z.string().min(1),
    state: z.string().min(1),
    pincode: z.string().min(4),
  }),
  paymentMethod: z.enum(["COD", "RAZORPAY"]),
  couponCode: z.string().optional(),
});

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const userId = (session?.user as any)?.id || null;

    const body = await req.json();
    const result = createOrderSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues?.[0]?.message || "Invalid order details" },
        { status: 400 }
      );
    }

    const { items, shippingAddress, paymentMethod, couponCode } = result.data;

    // 1. Fetch products from DB to strictly calculate prices and check stock
    const productIds = items.map((i) => i.productId);
    const dbProducts = await prisma.product.findMany({
      where: { id: { in: productIds } },
      include: { images: { orderBy: { order: "asc" } } },
    });

    const productMap = new Map<number, any>();
    for (const p of dbProducts) {
      productMap.set(p.id, p);
    }

    let subtotal = 0;
    const orderItemsData: any[] = [];

    for (const item of items) {
      const dbProduct = productMap.get(item.productId);
      if (!dbProduct) {
        return NextResponse.json(
          { error: `Product ID ${item.productId} not found.` },
          { status: 400 }
        );
      }
      if (dbProduct.stock < item.quantity) {
        return NextResponse.json(
          { error: `Insufficient stock for ${dbProduct.name}. Available: ${dbProduct.stock}` },
          { status: 400 }
        );
      }

      const activePrice = dbProduct.salePrice !== null ? dbProduct.salePrice : dbProduct.price;
      subtotal += activePrice * item.quantity;

      const firstImage =
        dbProduct.images && dbProduct.images.length > 0
          ? dbProduct.images[0].url
          : "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800&q=80";

      orderItemsData.push({
        productId: dbProduct.id,
        name: dbProduct.name,
        price: activePrice,
        quantity: item.quantity,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor,
        image: firstImage,
      });
    }

    // 2. Coupon discount verification
    let discount = 0;
    let appliedCoupon = null;
    if (couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: couponCode.toUpperCase().trim() },
      });
      if (
        coupon &&
        coupon.isActive &&
        (!coupon.expiresAt || new Date(coupon.expiresAt) >= new Date()) &&
        subtotal >= coupon.minOrderAmount
      ) {
        appliedCoupon = coupon.code;
        if (coupon.discountType === "PERCENT") {
          discount = (subtotal * coupon.value) / 100;
          if (coupon.maxDiscount && discount > coupon.maxDiscount) {
            discount = coupon.maxDiscount;
          }
        } else {
          discount = Math.min(coupon.value, subtotal);
        }
      }
    }

    discount = Math.round(discount);
    const shippingFee = subtotal >= 2999 ? 0 : 199;
    const total = Math.max(0, subtotal - discount + shippingFee);

    const orderNumber = `AH-${Math.floor(100000 + Math.random() * 900000)}`;

    // 3. Handle Razorpay order creation if selected
    let razorpayOrderId: string | null = null;
    if (paymentMethod === "RAZORPAY") {
      const rzpKeyId = process.env.RAZORPAY_KEY_ID || "rzp_test_1DP5mmOlF5G5ag";
      const rzpSecret = process.env.RAZORPAY_KEY_SECRET || "s8e9r8v9e7r4s3e2c1r0e9t8";

      const razorpay = new Razorpay({
        key_id: rzpKeyId,
        key_secret: rzpSecret,
      });

      const rzpOrder = await razorpay.orders.create({
        amount: Math.round(total * 100), // in paise
        currency: "INR",
        receipt: orderNumber,
        notes: {
          customerName: `${shippingAddress.firstName} ${shippingAddress.lastName}`,
          email: shippingAddress.email,
        },
      });

      razorpayOrderId = rzpOrder.id;
    }

    // 4. Create Order & Items in DB with Stock update
    const createdOrder = await prisma.$transaction(async (tx) => {
      // Reduce product stock
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      const order = await tx.order.create({
        data: {
          orderNumber,
          userId,
          guestEmail: !userId ? shippingAddress.email : null,
          customerName: `${shippingAddress.firstName} ${shippingAddress.lastName}`.trim(),
          customerPhone: shippingAddress.phone.trim(),
          shippingAddress: JSON.stringify(shippingAddress),
          status: paymentMethod === "COD" ? "PENDING" : "PENDING",
          paymentMethod,
          paymentStatus: "PENDING",
          razorpayOrderId,
          subtotal,
          discount,
          couponCode: appliedCoupon,
          shippingFee,
          total,
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: true,
        },
      });

      return order;
    });

    if (paymentMethod === "COD") {
      sendOrderConfirmationEmail(createdOrder).catch(() => {});
    }

    return NextResponse.json({
      success: true,
      order: createdOrder,
      razorpayOrderId,
      razorpayKeyId: process.env.RAZORPAY_KEY_ID || "rzp_test_1DP5mmOlF5G5ag",
    });
  } catch (error) {
    console.error("POST /api/orders/create error:", error);
    return NextResponse.json({ error: "Failed to create order" }, { status: 500 });
  }
}
