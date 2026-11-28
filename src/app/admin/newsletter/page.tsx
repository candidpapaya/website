"use client";

import { useEffect, useState } from "react";

export default function AdminNewsletterPage() {
  const [subscribers, setSubscribers] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/admin/newsletter")
      .then((res) => res.json())
      .then((data) => setSubscribers(data));
  }, []);

  const exportCSV = () => {
    const csvContent =
      "data:text/csv;charset=utf-8," +
      ["Email,SubscribedDate", ...subscribers.map((s) => `${s.email},${s.createdAt}`)].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "artisana_newsletter_subscribers.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">Audience</span>
          <h1 className="font-heading text-3xl font-semibold text-charcoal mt-1">Newsletter Subscribers</h1>
        </div>
        <button
          onClick={exportCSV}
          className="bg-charcoal hover:bg-charcoal-light text-cream px-5 py-2.5 rounded-full text-xs font-medium transition-colors"
        >
          Export CSV (Download)
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-cream-dark p-6 shadow-sm">
        <div className="divide-y divide-cream-dark text-sm">
          {subscribers.map((s) => (
            <div key={s.id} className="py-3 flex items-center justify-between">
              <span className="font-medium text-charcoal">{s.email}</span>
              <span className="text-xs text-charcoal-light">
                {new Date(s.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
