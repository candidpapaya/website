import { redirect } from "next/navigation";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import React from "react";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  const user = session?.user as any;

  if (!user || user.role !== "ADMIN") {
    redirect("/login?callbackUrl=/admin");
  }

  const navLinks = [
    { name: "Dashboard", href: "/admin", icon: "📊" },
    { name: "Products", href: "/admin/products", icon: "🏺" },
    { name: "Categories", href: "/admin/categories", icon: "📁" },
    { name: "Collections", href: "/admin/collections", icon: "✨" },
    { name: "Orders", href: "/admin/orders", icon: "📦" },
    { name: "Customize Requests", href: "/admin/customize", icon: "🎨" },
    { name: "Contact Messages", href: "/admin/contacts", icon: "✉️" },
    { name: "Newsletter", href: "/admin/newsletter", icon: "📰" },
    { name: "Coupons", href: "/admin/coupons", icon: "🏷️" },
  ];

  return (
    <div className="min-h-screen bg-cream flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-charcoal text-cream flex-shrink-0 flex flex-col justify-between p-6">
        <div>
          <div className="flex items-center justify-between pb-6 border-b border-white/10">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-terracotta font-semibold">Studio Admin</span>
              <h2 className="font-heading text-xl font-bold text-white">Artisana Home</h2>
            </div>
            <Link href="/" className="text-xs text-cream/60 hover:text-white" title="View Storefront">
              ↗
            </Link>
          </div>

          <nav className="mt-6 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-cream/80 hover:bg-white/10 hover:text-white transition-colors"
              >
                <span>{link.icon}</span>
                <span>{link.name}</span>
              </Link>
            ))}
          </nav>
        </div>

        <div className="pt-6 border-t border-white/10 mt-6 text-xs text-cream/60">
          <p className="font-medium text-cream">{user.name || "Administrator"}</p>
          <p className="truncate mt-0.5">{user.email}</p>
          <div className="mt-3">
            <Link href="/account" className="text-terracotta hover:underline">
              ← Customer Account
            </Link>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <main className="flex-1 p-6 sm:p-10">{children}</main>
      </div>
    </div>
  );
}
