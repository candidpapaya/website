import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { formatDbProduct } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const collection = searchParams.get("collection");
    const search = searchParams.get("search") || searchParams.get("q");
    const minPrice = searchParams.get("minPrice") ? Number(searchParams.get("minPrice")) : undefined;
    const maxPrice = searchParams.get("maxPrice") ? Number(searchParams.get("maxPrice")) : undefined;
    const isNew = searchParams.get("isNew") === "true";
    const isBestseller = searchParams.get("isBestseller") === "true";
    const sort = searchParams.get("sort") || "newest";
    const limit = searchParams.get("limit") ? Number(searchParams.get("limit")) : undefined;

    const where: any = {};

    if (category) {
      where.category = { slug: category };
    }

    if (collection) {
      where.collection = { slug: collection };
    }

    if (search && search.trim().length > 0) {
      const q = search.trim();
      where.OR = [
        { name: { contains: q } },
        { description: { contains: q } },
        { category: { name: { contains: q } } },
        { collection: { name: { contains: q } } },
      ];
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {};
      if (minPrice !== undefined) where.price.gte = minPrice;
      if (maxPrice !== undefined) where.price.lte = maxPrice;
    }

    if (isNew) where.isNew = true;
    if (isBestseller) where.isBestseller = true;

    let orderBy: any = { createdAt: "desc" };
    if (sort === "price-asc") orderBy = { price: "asc" };
    else if (sort === "price-desc") orderBy = { price: "desc" };
    else if (sort === "name-asc") orderBy = { name: "asc" };

    const products = await prisma.product.findMany({
      where,
      orderBy,
      take: limit,
      include: {
        category: true,
        collection: true,
        images: { orderBy: { order: "asc" } },
      },
    });

    return NextResponse.json(products.map(formatDbProduct));
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}
