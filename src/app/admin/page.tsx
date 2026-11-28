"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatPrice } from "@/lib/utils";

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await fetch("/api/admin/stats");
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) {
        console.error("Failed to load dashboard stats:", err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  if (loading) {
    return <div className="py-20 text-center text-charcoal-light">Loading Admin Dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">Overview</span>
        <h1 className="font-heading text-3xl font-semibold text-charcoal mt-1">Admin Dashboard</h1>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-2xl p-6 border border-cream-dark shadow-sm">
          <p className="text-xs text-charcoal-light uppercase tracking-wider font-semibold">Total Revenue</p>
          <h3 className="font-heading text-3xl font-bold text-charcoal mt-2">
            {formatPrice(stats?.totalRevenue || 0)}
          </h3>
          <p className="text-xs text-sage mt-1">From all non-cancelled orders</p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-cream-dark shadow-sm">
          <p className="text-xs text-charcoal-light uppercase tracking-wider font-semibold">Total Orders</p>
          <h3 className="font-heading text-3xl font-bold text-charcoal mt-2">
            {stats?.totalOrders || 0}
          </h3>
          <p className="text-xs text-charcoal-light mt-1">All time placements</p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-cream-dark shadow-sm">
          <p className="text-xs text-charcoal-light uppercase tracking-wider font-semibold">Orders This Month</p>
          <h3 className="font-heading text-3xl font-bold text-charcoal mt-2">
            {stats?.ordersThisMonth || 0}
          </h3>
          <p className="text-xs text-charcoal-light mt-1">Current calendar month</p>
        </div>

        <div className="bg-white rounded-2xl p-6 border border-cream-dark shadow-sm">
          <p className="text-xs text-charcoal-light uppercase tracking-wider font-semibold">Low-Stock Items</p>
          <h3 className={`font-heading text-3xl font-bold mt-2 ${stats?.lowStockProducts?.length > 0 ? "text-terracotta" : "text-charcoal"}`}>
            {stats?.lowStockProducts?.length || 0}
          </h3>
          <p className="text-xs text-charcoal-light mt-1">Products with stock ≤ 10</p>
        </div>
      </div>

      {/* Latest 5 Orders */}
      <div className="bg-white rounded-2xl p-6 border border-cream-dark shadow-sm space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-cream-dark">
          <h2 className="font-heading text-xl font-semibold text-charcoal">Latest 5 Orders</h2>
          <Link href="/admin/orders" className="text-xs text-terracotta hover:underline font-medium">
            View All Orders →
          </Link>
        </div>

        {stats?.latestOrders?.length === 0 ? (
          <p className="text-sm text-charcoal-light py-4">No orders placed yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-charcoal">
              <thead className="bg-cream-dark/50 text-xs uppercase tracking-wider text-charcoal-light">
                <tr>
                  <th className="p-3">Order Number</th>
                  <th className="p-3">Customer</th>
                  <th className="p-3">Date</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">Payment</th>
                  <th className="p-3 text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-cream-dark">
                {stats?.latestOrders?.map((o: any) => (
                  <tr key={o.id} className="hover:bg-cream/40 transition-colors">
                    <td className="p-3 font-medium">#{o.orderNumber}</td>
                    <td className="p-3">{o.customerName}</td>
                    <td className="p-3 text-xs text-charcoal-light">
                      {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}
                    </td>
                    <td className="p-3">
                      <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-cream-dark text-charcoal">
                        {o.status}
                      </span>
                    </td>
                    <td className="p-3 text-xs uppercase font-mono">{o.paymentMethod}</td>
                    <td className="p-3 text-right font-medium">{formatPrice(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
