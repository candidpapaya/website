"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function CheckoutPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, cartTotal, clearCart } = useCart();

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [placedOrder, setPlacedOrder] = useState<any>(null);

  // Address form
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    street: "",
    city: "",
    state: "Rajasthan",
    pincode: "",
    paymentMethod: "RAZORPAY" as "COD" | "RAZORPAY",
  });

  // Coupons
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponMsg, setCouponMsg] = useState("");

  // Populate from session if logged in
  useEffect(() => {
    if (session?.user) {
      const u = session.user as any;
      const names = (u.name || "").split(" ");
      setFormData((prev) => ({
        ...prev,
        firstName: prev.firstName || names[0] || "",
        lastName: prev.lastName || names.slice(1).join(" ") || "",
        email: prev.email || u.email || "",
      }));
    }
  }, [session]);

  // Load Razorpay Script
  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const discountAmount = appliedCoupon ? appliedCoupon.discount : 0;
  const shippingFee = cartTotal >= 2999 ? 0 : 199;
  const grandTotal = Math.max(0, cartTotal - discountAmount + shippingFee);

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;
    setCouponLoading(true);
    setCouponMsg("");
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponCode.trim(), subtotal: cartTotal }),
      });
      const data = await res.json();
      if (res.ok && data.valid) {
        setAppliedCoupon(data);
        setCouponMsg(`Coupon applied: saved ₹${data.discount}!`);
      } else {
        setAppliedCoupon(null);
        setCouponMsg(data.error || "Invalid coupon code");
      }
    } catch {
      setCouponMsg("Failed to validate coupon");
    } finally {
      setCouponLoading(false);
    }
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;

    setLoading(true);
    setErrorMsg("");

    try {
      const orderPayload = {
        items: items.map((i) => ({
          productId: i.product.id,
          quantity: i.quantity,
          selectedSize: i.selectedSize,
          selectedColor: i.selectedColor,
        })),
        shippingAddress: {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          street: formData.street,
          city: formData.city,
          state: formData.state,
          pincode: formData.pincode,
        },
        paymentMethod: formData.paymentMethod,
        couponCode: appliedCoupon ? appliedCoupon.code : undefined,
      };

      const res = await fetch("/api/orders/create", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      const resData = await res.json();
      if (!res.ok) {
        setErrorMsg(resData.error || "Could not process order");
        setLoading(false);
        return;
      }

      const { order, razorpayOrderId, razorpayKeyId } = resData;

      if (formData.paymentMethod === "COD") {
        clearCart();
        setPlacedOrder(order);
        setLoading(false);
        return;
      }

      // Razorpay Checkout Popup
      if (typeof window.Razorpay === "undefined") {
        setErrorMsg("Razorpay SDK failed to load. Please check your internet connection.");
        setLoading(false);
        return;
      }

      const options = {
        key: razorpayKeyId,
        amount: Math.round(order.total * 100),
        currency: "INR",
        name: "Artisana Home",
        description: `Order #${order.orderNumber}`,
        order_id: razorpayOrderId,
        handler: async function (response: any) {
          try {
            const verifyRes = await fetch("/api/orders/verify-payment", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                orderId: order.id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            const verifyData = await verifyRes.json();
            if (verifyRes.ok) {
              clearCart();
              setPlacedOrder(verifyData.order || order);
            } else {
              setErrorMsg(verifyData.error || "Payment verification failed");
            }
          } catch {
            setErrorMsg("Error verifying payment signature");
          } finally {
            setLoading(false);
          }
        },
        prefill: {
          name: `${formData.firstName} ${formData.lastName}`.trim(),
          email: formData.email,
          contact: formData.phone,
        },
        theme: {
          color: "#C67B5C",
        },
        modal: {
          ondismiss: function () {
            setLoading(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", function (resp: any) {
        setErrorMsg(resp.error?.description || "Payment failed. Please try again.");
        setLoading(false);
      });
      rzp.open();
    } catch (err: any) {
      setErrorMsg(err.message || "An unexpected error occurred");
      setLoading(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 bg-sage/20 text-terracotta rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">Order Confirmed</span>
        <h1 className="font-heading text-4xl font-semibold text-charcoal mt-2 mb-3">
          Thank You For Supporting Artisans
        </h1>
        <p className="text-charcoal-light text-base max-w-md mx-auto mb-2">
          Your order <span className="font-medium text-charcoal">#{placedOrder.orderNumber}</span> has been confirmed.
        </p>
        <p className="text-charcoal-light text-sm max-w-md mx-auto mb-8">
          A confirmation email has been dispatched to{" "}
          <span className="font-medium text-charcoal">{formData.email || "your inbox"}</span>.
        </p>

        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/account/orders"
            className="inline-block bg-charcoal text-cream px-8 py-3.5 rounded-full text-sm font-medium hover:bg-charcoal-light transition-colors"
          >
            View Order History
          </Link>
          <Link
            href="/"
            className="inline-block border border-cream-dark hover:border-terracotta text-charcoal px-8 py-3.5 rounded-full text-sm font-medium transition-colors"
          >
            Return to Store
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <h1 className="font-heading text-3xl font-semibold text-charcoal mb-4">Your Cart is Empty</h1>
        <p className="text-charcoal-light text-sm mb-6">Please add items to your cart before checking out.</p>
        <Link
          href="/new-arrivals"
          className="inline-block bg-charcoal text-cream px-8 py-3 rounded-full text-sm font-medium hover:bg-charcoal-light transition-colors"
        >
          Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-charcoal mb-8">Checkout</h1>

      {errorMsg && (
        <div className="mb-6 p-4 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Shipping & Payment details */}
        <div className="lg:col-span-2 space-y-8">
          {/* Contact Details */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-cream-dark space-y-4">
            <h2 className="font-heading text-xl font-semibold text-charcoal">Contact Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-charcoal mb-1">Email for Order Updates</label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="your.email@example.com"
                  className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-terracotta"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-charcoal mb-1">Phone Number (for Delivery)</label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-terracotta"
                />
              </div>
            </div>
          </div>

          {/* Shipping Address */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-cream-dark space-y-4">
            <h2 className="font-heading text-xl font-semibold text-charcoal">Shipping Address</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-charcoal mb-1">First Name</label>
                <input
                  type="text"
                  required
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-terracotta"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-charcoal mb-1">Last Name</label>
                <input
                  type="text"
                  required
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-terracotta"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal mb-1">Street Address, House No.</label>
              <input
                type="text"
                required
                value={formData.street}
                onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                placeholder="42 Artisan Lane, Civil Lines"
                className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-terracotta"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-charcoal mb-1">City</label>
                <input
                  type="text"
                  required
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-terracotta"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-charcoal mb-1">State</label>
                <input
                  type="text"
                  required
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-terracotta"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-charcoal mb-1">PIN Code</label>
                <input
                  type="text"
                  required
                  value={formData.pincode}
                  onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                  placeholder="302001"
                  className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-terracotta"
                />
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-cream-dark space-y-4">
            <h2 className="font-heading text-xl font-semibold text-charcoal">Payment Method</h2>
            <div className="space-y-3">
              {[
                {
                  id: "RAZORPAY",
                  name: "Online Payment via Razorpay (TEST Mode)",
                  desc: "UPI, Cards, NetBanking, Wallets",
                },
                {
                  id: "COD",
                  name: "Cash on Delivery (COD)",
                  desc: "Pay in cash at your doorstep upon delivery",
                },
              ].map((m) => (
                <label
                  key={m.id}
                  className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-colors ${
                    formData.paymentMethod === m.id
                      ? "border-terracotta bg-terracotta/5"
                      : "border-cream-dark hover:border-charcoal-light"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={m.id}
                      checked={formData.paymentMethod === m.id}
                      onChange={() => setFormData({ ...formData, paymentMethod: m.id as any })}
                      className="accent-terracotta"
                    />
                    <div>
                      <p className="text-sm font-medium text-charcoal">{m.name}</p>
                      <p className="text-xs text-charcoal-light">{m.desc}</p>
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Sidebar Summary & Coupons */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-cream-dark h-fit space-y-6">
          <h2 className="font-heading text-2xl font-semibold text-charcoal">Order Summary ({items.length})</h2>

          <div className="space-y-4 max-h-72 overflow-y-auto pr-1">
            {items.map((item) => (
              <div key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}`} className="flex gap-3 text-sm">
                <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-cream-dark flex-shrink-0">
                  <Image src={item.product.images[0]} alt={item.product.name} fill className="object-cover" sizes="56px" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-charcoal truncate">{item.product.name}</p>
                  <p className="text-xs text-charcoal-light">
                    Qty: {item.quantity} · {item.selectedSize}
                  </p>
                  <p className="text-xs font-semibold text-charcoal mt-1">
                    {formatPrice((item.product.salePrice ?? item.product.price) * item.quantity)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Coupon Code Input */}
          <div className="border-t border-cream-dark pt-4">
            <label className="block text-xs font-medium text-charcoal mb-2">Discount Coupon Code</label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g. WELCOME10"
                value={couponCode}
                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                className="flex-1 bg-cream/40 border border-cream-dark rounded-xl px-3 py-2 text-xs uppercase tracking-wider focus:outline-none focus:border-terracotta"
              />
              <button
                type="button"
                onClick={handleApplyCoupon}
                disabled={couponLoading || !couponCode}
                className="bg-charcoal text-cream hover:bg-charcoal-light px-4 py-2 rounded-xl text-xs font-medium transition-colors disabled:opacity-50"
              >
                {couponLoading ? "..." : "Apply"}
              </button>
            </div>
            {couponMsg && (
              <p className={`text-xs mt-1.5 ${appliedCoupon ? "text-sage" : "text-terracotta"}`}>
                {couponMsg}
              </p>
            )}
          </div>

          <div className="border-t border-cream-dark pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-charcoal-light">
              <span>Subtotal</span>
              <span className="text-charcoal font-medium">{formatPrice(cartTotal)}</span>
            </div>
            {appliedCoupon && (
              <div className="flex justify-between text-sage font-medium">
                <span>Discount ({appliedCoupon.code})</span>
                <span>-{formatPrice(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-charcoal-light">
              <span>Shipping</span>
              <span className="text-sage font-medium">{shippingFee === 0 ? "FREE" : formatPrice(shippingFee)}</span>
            </div>
            <div className="border-t border-cream-dark pt-3 flex justify-between text-base">
              <span className="font-heading font-semibold text-charcoal text-lg">Total</span>
              <span className="font-heading font-bold text-charcoal text-xl">{formatPrice(grandTotal)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-terracotta hover:bg-terracotta-dark text-white py-4 rounded-full font-medium text-sm transition-colors shadow-sm disabled:opacity-50"
          >
            {loading ? "Processing Order..." : `Pay Now (${formatPrice(grandTotal)})`}
          </button>
        </div>
      </form>
    </div>
  );
}
