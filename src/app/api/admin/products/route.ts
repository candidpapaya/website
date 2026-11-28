import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin, unauthorizedAdminResponse } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";

    const where: any = {};
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { slug: { contains: search } },
      ];
    }

    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
        collection: true,
        images: { orderBy: { order: "asc" } },
      },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json(products);
  } catch (error) {
    console.error("GET /api/admin/products error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const body = await req.json();
    const {
      name,
      slug,
      description,
      price,
      salePrice,
      stock,
      categoryId,
      collectionId,
      isNew,
      isBestseller,
      sizes,
      colors,
      imageUrls,
    } = body;

    const product = await prisma.product.create({
      data: {
        name,
        slug: slug.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-"),
        description,
        price: Number(price),
        salePrice: salePrice ? Number(salePrice) : null,
        stock: Number(stock) || 0,
        categoryId,
        collectionId,
        isNew: Boolean(isNew),
        isBestseller: Boolean(isBestseller),
        sizes: typeof sizes === "string" ? sizes : JSON.stringify(sizes || ["Standard"]),
        colors: typeof colors === "string" ? colors : JSON.stringify(colors || ["Natural"]),
      },
    });

    // Add images
    if (Array.isArray(imageUrls)) {
      for (let i = 0; i < imageUrls.length; i++) {
        if (imageUrls[i]) {
          await prisma.productImage.create({
            data: {
              productId: product.id,
              url: imageUrls[i],
              isPrimary: i === 0,
              order: i,
            },
          });
        }
      }
    }

    return NextResponse.json(product);
  } catch (error) {
    console.error("POST /api/admin/products error:", error);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}
