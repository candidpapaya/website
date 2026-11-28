import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin, unauthorizedAdminResponse } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id: Number(id) },
      include: {
        category: true,
        collection: true,
        images: { orderBy: { order: "asc" } },
      },
    });
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 });
    }
    return NextResponse.json(product);
  } catch (error) {
    return NextResponse.json({ error: "Failed to load product" }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const { id } = await params;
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

    const updated = await prisma.product.update({
      where: { id: Number(id) },
      data: {
        name,
        slug: slug.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-"),
        description,
        price: Number(price),
        salePrice: salePrice ? Number(salePrice) : null,
        stock: Number(stock),
        categoryId,
        collectionId,
        isNew: Boolean(isNew),
        isBestseller: Boolean(isBestseller),
        sizes: typeof sizes === "string" ? sizes : JSON.stringify(sizes || ["Standard"]),
        colors: typeof colors === "string" ? colors : JSON.stringify(colors || ["Natural"]),
      },
    });

    if (Array.isArray(imageUrls)) {
      await prisma.productImage.deleteMany({ where: { productId: Number(id) } });
      for (let i = 0; i < imageUrls.length; i++) {
        if (imageUrls[i]) {
          await prisma.productImage.create({
            data: {
              productId: Number(id),
              url: imageUrls[i],
              isPrimary: i === 0,
              order: i,
            },
          });
        }
      }
    }

    return NextResponse.json(updated);
  } catch (error) {
    console.error("PUT /api/admin/products/[id] error:", error);
    return NextResponse.json({ error: "Failed to update product" }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const { id } = await params;
    await prisma.product.delete({
      where: { id: Number(id) },
    });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE product error:", error);
    return NextResponse.json({ error: "Failed to delete product" }, { status: 500 });
  }
}
