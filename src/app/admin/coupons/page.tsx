"use client";

import { useEffect, useState } from "react";

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<any[]>([]);
  const [code, setCode] = useState("");
  const [discountType, setDiscountType] = useState("PERCENT");
  const [value, setValue] = useState(10);
  const [minOrderAmount, setMinOrderAmount] = useState(1500);
  const [maxDiscount, setMaxDiscount] = useState("");

  const loadCoupons = async () => {
    const res = await fetch("/api/admin/coupons");
    if (res.ok) setCoupons(await res.json());
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code,
          discountType,
          value,
          minOrderAmount,
          maxDiscount: maxDiscount ? Number(maxDiscount) : null,
        }),
      });
      if (res.ok) {
        setCode("");
        loadCoupons();
      } else {
        alert("Coupon code already exists");
      }
    } catch {
      alert("Error adding coupon");
    }
  };

  const handleToggle = async (id: string, currentActive: boolean) => {
    const res = await fetch("/api/admin/coupons", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, isActive: !currentActive }),
    });
    if (res.ok) loadCoupons();
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">Promotions</span>
        <h1 className="font-heading text-3xl font-semibold text-charcoal mt-1">Coupons Management</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white rounded-2xl p-6 border border-cream-dark h-fit shadow-sm">
          <h2 className="font-heading text-xl font-semibold text-charcoal mb-4">Create New Coupon</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-charcoal mb-1">Coupon Code</label>
              <input
                type="text"
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. SUMMER20"
                className="w-full bg-cream/40 border border-cream-dark rounded-xl px-3 py-2 text-sm uppercase tracking-wider focus:outline-none focus:border-terracotta"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-charcoal mb-1">Discount Type</label>
                <select
                  value={discountType}
                  onChange={(e) => setDiscountType(e.target.value)}
                  className="w-full bg-cream/40 border border-cream-dark rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-terracotta"
                >
                  <option value="PERCENT">Percent (%)</option>
                  <option value="FLAT">Flat Amount (₹)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-charcoal mb-1">Value</label>
                <input
                  type="number"
                  required
                  value={value}
                  onChange={(e) => setValue(Number(e.target.value))}
                  className="w-full bg-cream/40 border border-cream-dark rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-terracotta"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal mb-1">Min Order Amount (₹)</label>
              <input
                type="number"
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(Number(e.target.value))}
                className="w-full bg-cream/40 border border-cream-dark rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-terracotta"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal mb-1">Max Discount Cap (Optional ₹)</label>
              <input
                type="number"
                value={maxDiscount}
                onChange={(e) => setMaxDiscount(e.target.value)}
                placeholder="No limit"
                className="w-full bg-cream/40 border border-cream-dark rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-terracotta"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-terracotta hover:bg-terracotta-dark text-white py-2.5 rounded-full text-xs font-medium transition-colors"
            >
              Create Coupon
            </button>
          </form>
        </div>

        <div className="lg:col-span-2 bg-white rounded-2xl border border-cream-dark p-6 shadow-sm">
          <h2 className="font-heading text-xl font-semibold text-charcoal mb-4">Active & Inactive Coupons</h2>
          <div className="divide-y divide-cream-dark">
            {coupons.map((c) => (
              <div key={c.id} className="py-4 flex items-center justify-between gap-4">
                <div>
                  <span className="font-mono font-bold text-sm bg-cream-dark px-2.5 py-1 rounded-md text-charcoal">
                    {c.code}
                  </span>
                  <p className="text-xs text-charcoal-light mt-2">
                    {c.discountType === "PERCENT" ? `${c.value}% off` : `₹${c.value} flat discount`} · Min Order: ₹{c.minOrderAmount}
                    {c.maxDiscount && ` · Max Cap: ₹${c.maxDiscount}`}
                  </p>
                </div>
                <button
                  onClick={() => handleToggle(c.id, c.isActive)}
                  className={`text-xs px-3 py-1 rounded-full font-semibold transition-colors ${
                    c.isActive ? "bg-green-100 text-green-800 hover:bg-red-100 hover:text-red-800" : "bg-red-100 text-red-800 hover:bg-green-100 hover:text-green-800"
                  }`}
                >
                  {c.isActive ? "Active (Disable)" : "Disabled (Enable)"}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
