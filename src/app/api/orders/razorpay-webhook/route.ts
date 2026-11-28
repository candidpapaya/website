import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import crypto from "crypto";
import { sendOrderConfirmationEmail } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET || "rzp_webhook_secret_artisana";
    const signature = req.headers.get("x-razorpay-signature");

    const rawBody = await req.text();

    if (signature) {
      const expectedSignature = crypto
        .createHmac("sha256", webhookSecret)
        .update(rawBody)
        .digest("hex");

      if (expectedSignature !== signature) {
        return NextResponse.json({ error: "Invalid webhook signature" }, { status: 400 });
      }
    }

    const payload = JSON.parse(rawBody);
    const event = payload.event;

    if (event === "order.paid" || event === "payment.captured") {
      const rzpOrderId = payload.payload?.order?.entity?.id || payload.payload?.payment?.entity?.order_id;
      const rzpPaymentId = payload.payload?.payment?.entity?.id;

      if (rzpOrderId) {
        const order = await prisma.order.findFirst({
          where: { razorpayOrderId: rzpOrderId },
          include: { items: true },
        });

        if (order && order.paymentStatus !== "PAID") {
          const updated = await prisma.order.update({
            where: { id: order.id },
            data: {
              paymentStatus: "PAID",
              status: "PAID",
              razorpayPaymentId: rzpPaymentId || order.razorpayPaymentId,
            },
            include: { items: true },
          });

          sendOrderConfirmationEmail(updated).catch(() => {});
        }
      }
    }

    return NextResponse.json({ status: "ok" });
  } catch (error) {
    console.error("Razorpay webhook error:", error);
    return NextResponse.json({ error: "Webhook handler error" }, { status: 500 });
  }
}
