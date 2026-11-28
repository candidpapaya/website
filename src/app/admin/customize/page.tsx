"use client";

import { useEffect, useState } from "react";

export default function AdminCustomizePage() {
  const [requests, setRequests] = useState<any[]>([]);

  const loadRequests = async () => {
    const res = await fetch("/api/admin/customize");
    if (res.ok) setRequests(await res.json());
  };

  useEffect(() => {
    loadRequests();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    const res = await fetch("/api/admin/customize", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) loadRequests();
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">Bespoke</span>
        <h1 className="font-heading text-3xl font-semibold text-charcoal mt-1">Custom Order Requests</h1>
      </div>

      <div className="space-y-4">
        {requests.map((r) => (
          <div key={r.id} className="bg-white rounded-2xl p-6 border border-cream-dark shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-3 border-b border-cream-dark">
              <div>
                <h3 className="font-heading text-xl font-bold text-charcoal">{r.name}</h3>
                <p className="text-xs text-charcoal-light">Phone: {r.phone} · Email: {r.email}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${r.status === "CLOSED" ? "bg-cream-dark text-charcoal" : r.status === "CONTACTED" ? "bg-blue-100 text-blue-800" : "bg-yellow-100 text-yellow-800"}`}>
                  {r.status}
                </span>
                <select
                  defaultValue={r.status}
                  onChange={(e) => handleUpdateStatus(r.id, e.target.value)}
                  className="bg-white border border-cream-dark rounded-xl px-2 py-1 text-xs"
                >
                  <option value="PENDING">Pending</option>
                  <option value="CONTACTED">Contacted</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-charcoal-light">
              <div>
                <span className="font-semibold text-charcoal">Category:</span> {r.productType}
              </div>
              <div>
                <span className="font-semibold text-charcoal">Preferred Collection:</span> {r.preferredCollection}
              </div>
              <div>
                <span className="font-semibold text-charcoal">Size & Colors:</span> {r.size || "Standard"} · {r.colorPreference || "Natural"}
              </div>
            </div>

            {r.message && (
              <div className="p-3 bg-cream/40 rounded-xl text-xs text-charcoal">
                <span className="font-semibold">Client Notes:</span> {r.message}
              </div>
            )}

            {r.imageUrl && (
              <div>
                <p className="text-xs font-semibold text-charcoal mb-1">Attached Image Reference:</p>
                <a href={r.imageUrl} target="_blank" rel="noreferrer" className="text-xs text-terracotta hover:underline">
                  {r.imageUrl}
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
