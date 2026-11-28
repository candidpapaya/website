"use client";

import { useEffect, useState } from "react";

export default function AdminContactsPage() {
  const [messages, setMessages] = useState<any[]>([]);

  const loadMessages = async () => {
    const res = await fetch("/api/admin/contacts");
    if (res.ok) setMessages(await res.json());
  };

  useEffect(() => {
    loadMessages();
  }, []);

  const handleUpdateStatus = async (id: string, status: string) => {
    const res = await fetch("/api/admin/contacts", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) loadMessages();
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">Inquiries</span>
        <h1 className="font-heading text-3xl font-semibold text-charcoal mt-1">Contact Messages</h1>
      </div>

      <div className="space-y-4">
        {messages.map((m) => (
          <div key={m.id} className="bg-white rounded-2xl p-6 border border-cream-dark shadow-sm space-y-3">
            <div className="flex items-center justify-between pb-3 border-b border-cream-dark">
              <div>
                <h3 className="font-medium text-charcoal">{m.subject}</h3>
                <p className="text-xs text-charcoal-light">From: {m.name} ({m.email})</p>
              </div>
              <select
                defaultValue={m.status}
                onChange={(e) => handleUpdateStatus(m.id, e.target.value)}
                className="bg-white border border-cream-dark rounded-xl px-2 py-1 text-xs"
              >
                <option value="UNREAD">Unread</option>
                <option value="READ">Read</option>
                <option value="REPLIED">Replied</option>
              </select>
            </div>
            <p className="text-xs text-charcoal-light leading-relaxed">{m.message}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
