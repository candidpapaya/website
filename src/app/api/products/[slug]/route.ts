import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { formatDbProduct } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params;

    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        collection: true,
        images: { orderBy: { order: "asc" } },
        reviews: { orderBy: { createdAt: "desc" } },
      },
    });

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }

    // Related products (same category or collection)
    const related = await prisma.product.findMany({
      where: {
        id: { not: product.id },
        OR: [
          { categoryId: product.categoryId },
          { collectionId: product.collectionId },
        ],
      },
      take: 4,
      include: {
        category: true,
        collection: true,
        images: { orderBy: { order: "asc" } },
      },
    });

    return NextResponse.json({
      product: formatDbProduct(product),
      related: related.map(formatDbProduct),
    });
  } catch (error) {
    console.error("GET /api/products/[slug] error:", error);
    return NextResponse.json({ error: "Failed to fetch product" }, { status: 500 });
  }
}
