import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { formatDbProduct } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const newArrivals = await prisma.product.findMany({
      where: { isNew: true },
      take: 8,
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        collection: true,
        images: { orderBy: { order: "asc" } },
      },
    });

    const bestsellers = await prisma.product.findMany({
      where: { isBestseller: true },
      take: 8,
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        collection: true,
        images: { orderBy: { order: "asc" } },
      },
    });

    return NextResponse.json({
      newArrivals: newArrivals.map(formatDbProduct),
      bestsellers: bestsellers.map(formatDbProduct),
    });
  } catch (error) {
    console.error("GET /api/products/featured error:", error);
    return NextResponse.json({ error: "Failed to fetch featured products" }, { status: 500 });
  }
}
