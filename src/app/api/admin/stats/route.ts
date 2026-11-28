import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { requireAdmin, unauthorizedAdminResponse } from "@/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) return unauthorizedAdminResponse();

  try {
    const totalOrders = await prisma.order.count();
    const orders = await prisma.order.findMany();
    const totalRevenue = orders
      .filter((o) => o.status !== "CANCELLED")
      .reduce((acc, curr) => acc + curr.total, 0);

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const ordersThisMonth = await prisma.order.count({
      where: {
        createdAt: {
          gte: startOfMonth,
        },
      },
    });

    const lowStockProducts = await prisma.product.findMany({
      where: {
        stock: {
          lte: 10,
        },
      },
      include: {
        images: { orderBy: { order: "asc" } },
      },
    });

    const latestOrders = await prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: "desc" },
      include: {
        items: true,
      },
    });

    return NextResponse.json({
      totalOrders,
      totalRevenue,
      ordersThisMonth,
      lowStockProducts,
      latestOrders,
    });
  } catch (error) {
    console.error("GET /api/admin/stats error:", error);
    return NextResponse.json({ error: "Failed to load admin stats" }, { status: 500 });
  }
}
