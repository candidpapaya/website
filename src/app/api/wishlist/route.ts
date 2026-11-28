import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !(session.user as any).id) {
      return NextResponse.json({ wishlist: [] });
    }

    const userId = (session.user as any).id as string;
    const items = await prisma.wishlistItem.findMany({
      where: { userId },
      select: { productId: true },
    });

    return NextResponse.json({ wishlist: items.map((i) => i.productId) });
  } catch (error) {
    console.error("GET /api/wishlist error:", error);
    return NextResponse.json({ error: "Failed to fetch wishlist" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !(session.user as any).id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id as string;
    const body = await req.json();
    const productId = Number(body.productId);

    if (!productId) {
      return NextResponse.json({ error: "Product ID required" }, { status: 400 });
    }

    const existing = await prisma.wishlistItem.findUnique({
      where: { userId_productId: { userId, productId } },
    });

    if (existing) {
      await prisma.wishlistItem.delete({
        where: { id: existing.id },
      });
      return NextResponse.json({ inWishlist: false, productId });
    } else {
      await prisma.wishlistItem.create({
        data: { userId, productId },
      });
      return NextResponse.json({ inWishlist: true, productId });
    }
  } catch (error) {
    console.error("POST /api/wishlist error:", error);
    return NextResponse.json({ error: "Failed to update wishlist" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user || !(session.user as any).id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id as string;
    const body = await req.json();
    const productIds: number[] = Array.isArray(body.productIds) ? body.productIds : [];

    for (const pId of productIds) {
      const numId = Number(pId);
      if (!numId) continue;
      await prisma.wishlistItem.upsert({
        where: { userId_productId: { userId, productId: numId } },
        update: {},
        create: { userId, productId: numId },
      });
    }

    const items = await prisma.wishlistItem.findMany({
      where: { userId },
      select: { productId: true },
    });

    return NextResponse.json({ wishlist: items.map((i) => i.productId) });
  } catch (error) {
    console.error("PUT /api/wishlist merge error:", error);
    return NextResponse.json({ error: "Failed to merge wishlist" }, { status: 500 });
  }
}
