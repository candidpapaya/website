"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";

export default function OrdersPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/account/orders");
      return;
    }

    if (status === "authenticated") {
      async function loadOrders() {
        try {
          const res = await fetch("/api/orders/my-orders");
          if (res.ok) {
            const data = await res.json();
            setOrders(data);
          }
        } catch (err) {
          console.error("Failed to load orders:", err);
        } finally {
          setLoading(false);
        }
      }
      loadOrders();
    }
  }, [status, router]);

  if (status === "loading" || loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-charcoal-light">Loading your order history...</p>
      </div>
    );
  }

  return (
    <div className="py-12 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8 pb-4 border-b border-cream-dark">
          <div>
            <Link href="/account" className="text-xs text-terracotta hover:underline font-medium">
              ← Back to Account
            </Link>
            <h1 className="font-heading text-3xl font-semibold text-charcoal mt-1">My Orders</h1>
          </div>
          <p className="text-xs text-charcoal-light">{orders.length} orders placed</p>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-cream-dark">
            <div className="w-14 h-14 bg-cream-dark text-charcoal-light/60 rounded-full flex items-center justify-center mx-auto mb-4">
              📦
            </div>
            <h2 className="font-heading text-2xl font-semibold text-charcoal mb-2">No Orders Placed Yet</h2>
            <p className="text-sm text-charcoal-light max-w-sm mx-auto mb-6">
              When you purchase our handcrafted decor pieces, your order history and tracking updates will appear here.
            </p>
            <Link
              href="/new-arrivals"
              className="inline-block bg-charcoal text-cream px-8 py-3 rounded-full text-sm font-medium hover:bg-charcoal-light transition-colors"
            >
              Discover Handcrafted Decor
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-white rounded-2xl p-6 border border-cream-dark shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-cream-dark pb-4">
                  <div>
                    <span className="font-heading text-lg font-bold text-charcoal">
                      Order #{order.orderNumber}
                    </span>
                    <p className="text-xs text-charcoal-light mt-0.5">
                      Placed on {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        order.status === "PAID"
                          ? "bg-green-100 text-green-800"
                          : order.status === "DELIVERED"
                          ? "bg-blue-100 text-blue-800"
                          : order.status === "SHIPPED"
                          ? "bg-yellow-100 text-yellow-800"
                          : "bg-cream-dark text-charcoal"
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="text-xs px-2.5 py-1 rounded-full bg-cream-dark text-charcoal uppercase font-mono">
                      {order.paymentMethod}
                    </span>
                  </div>
                </div>

                {/* Items */}
                <div className="space-y-3">
                  {order.items?.map((item: any) => (
                    <div key={item.id} className="flex items-center gap-4 text-sm">
                      <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-cream-dark flex-shrink-0">
                        <Image src={item.image} alt={item.name} fill className="object-cover" sizes="56px" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-charcoal truncate">{item.name}</p>
                        <p className="text-xs text-charcoal-light">
                          Qty: {item.quantity} · {item.selectedSize} · {item.selectedColor}
                        </p>
                      </div>
                      <span className="font-semibold text-charcoal text-sm">
                        {formatPrice(item.price * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-cream-dark pt-3 flex flex-wrap items-center justify-between text-xs text-charcoal-light">
                  <div>
                    {order.trackingNumber ? (
                      <p className="text-xs text-sage font-medium">Tracking: {order.trackingNumber}</p>
                    ) : (
                      <p>Courier tracking will be updated once shipped.</p>
                    )}
                  </div>
                  <div className="text-right">
                    <span>Total: </span>
                    <span className="font-heading text-lg font-bold text-charcoal ml-1">
                      {formatPrice(order.total)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
