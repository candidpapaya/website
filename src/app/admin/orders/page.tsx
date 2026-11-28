"use client";

import { useEffect, useState } from "react";
import { formatPrice } from "@/lib/utils";

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/orders?status=${statusFilter}`);
      if (res.ok) setOrders(await res.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [statusFilter]);

  const handleUpdateStatus = async (id: string, newStatus: string, trackingNumber?: string) => {
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, status: newStatus, trackingNumber }),
      });
      if (res.ok) {
        loadOrders();
      }
    } catch (err) {
      alert("Error updating order status");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">Sales</span>
          <h1 className="font-heading text-3xl font-semibold text-charcoal mt-1">Orders Management</h1>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-xs text-charcoal-light font-medium">Filter:</label>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-white border border-cream-dark rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-terracotta"
          >
            <option value="ALL">All Statuses</option>
            <option value="PENDING">Pending</option>
            <option value="PAID">Paid</option>
            <option value="SHIPPED">Shipped</option>
            <option value="DELIVERED">Delivered</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </div>
      </div>

      {loading ? (
        <p className="text-sm text-charcoal-light py-8 text-center">Loading orders...</p>
      ) : orders.length === 0 ? (
        <p className="text-sm text-charcoal-light py-8 text-center">No orders match criteria.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => {
            const isExpanded = expandedOrderId === o.id;
            let addressObj: any = {};
            try {
              addressObj = JSON.parse(o.shippingAddress);
            } catch {
              addressObj = { street: o.shippingAddress };
            }

            return (
              <div key={o.id} className="bg-white rounded-2xl border border-cream-dark shadow-sm overflow-hidden">
                <div
                  className="p-5 flex flex-wrap items-center justify-between gap-4 cursor-pointer hover:bg-cream/20 transition-colors"
                  onClick={() => setExpandedOrderId(isExpanded ? null : o.id)}
                >
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="font-heading text-lg font-bold text-charcoal">#{o.orderNumber}</p>
                      <p className="text-xs text-charcoal-light">
                        {new Date(o.createdAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </p>
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-charcoal">{o.customerName}</p>
                    <p className="text-xs text-charcoal-light">{o.customerPhone}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        o.status === "PAID"
                          ? "bg-green-100 text-green-800"
                          : o.status === "DELIVERED"
                          ? "bg-blue-100 text-blue-800"
                          : o.status === "SHIPPED"
                          ? "bg-yellow-100 text-yellow-800"
                          : o.status === "CANCELLED"
                          ? "bg-red-100 text-red-800"
                          : "bg-cream-dark text-charcoal"
                      }`}
                    >
                      {o.status}
                    </span>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-cream-dark text-charcoal uppercase font-mono">
                      {o.paymentMethod}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="font-heading text-lg font-bold text-charcoal">{formatPrice(o.total)}</span>
                    <p className="text-[11px] text-terracotta">{isExpanded ? "▲ Hide" : "▼ Details"}</p>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="p-6 border-t border-cream-dark bg-cream/30 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                      <div>
                        <h4 className="font-semibold text-charcoal mb-2">Shipping Address</h4>
                        <p className="text-xs text-charcoal-light leading-relaxed">
                          {addressObj.firstName} {addressObj.lastName}<br />
                          {addressObj.street}<br />
                          {addressObj.city}, {addressObj.state} - {addressObj.pincode}<br />
                          Phone: {addressObj.phone || o.customerPhone}<br />
                          Email: {addressObj.email || o.guestEmail || o.user?.email}
                        </p>
                      </div>

                      <div>
                        <h4 className="font-semibold text-charcoal mb-2">Update Order Status</h4>
                        <div className="space-y-3">
                          <div className="flex gap-2">
                            <select
                              defaultValue={o.status}
                              onChange={(e) => handleUpdateStatus(o.id, e.target.value)}
                              className="bg-white border border-cream-dark rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-terracotta"
                            >
                              <option value="PENDING">Pending</option>
                              <option value="PAID">Paid</option>
                              <option value="SHIPPED">Shipped</option>
                              <option value="DELIVERED">Delivered</option>
                              <option value="CANCELLED">Cancelled</option>
                            </select>
                          </div>

                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Add / Edit Courier Tracking #"
                              defaultValue={o.trackingNumber || ""}
                              onBlur={(e) => handleUpdateStatus(o.id, o.status, e.target.value)}
                              className="bg-white border border-cream-dark rounded-xl px-3 py-2 text-xs w-full focus:outline-none focus:border-terracotta"
                            />
                          </div>
                          <p className="text-[11px] text-charcoal-light">
                            Changing status or tracking will automatically email the customer.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-semibold text-charcoal mb-2">Ordered Items ({o.items?.length})</h4>
                      <div className="divide-y divide-cream-dark bg-white rounded-xl border border-cream-dark">
                        {o.items?.map((item: any) => (
                          <div key={item.id} className="p-3 flex items-center justify-between text-xs">
                            <div>
                              <p className="font-medium text-charcoal text-sm">{item.name}</p>
                              <p className="text-charcoal-light">
                                Qty: {item.quantity} · {item.selectedSize} · {item.selectedColor}
                              </p>
                            </div>
                            <span className="font-semibold text-charcoal">{formatPrice(item.price * item.quantity)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
