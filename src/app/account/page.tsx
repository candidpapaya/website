"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

export default function AccountPage() {
  const { data: session, status } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login");
    }
  }, [status, router]);

  if (status === "loading" || !session?.user) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <p className="text-charcoal-light">Loading account details...</p>
      </div>
    );
  }

  const user = session.user as any;
  const isAdmin = user.role === "ADMIN";

  return (
    <div className="py-12 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-10 pb-6 border-b border-cream-dark">
          <div>
            <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">Account Overview</span>
            <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-charcoal mt-1">
              Namaste, {user.name || "Patron"}
            </h1>
            <p className="text-sm text-charcoal-light mt-1">{user.email}</p>
          </div>

          <div className="flex items-center gap-3">
            {isAdmin && (
              <Link
                href="/admin"
                className="bg-charcoal text-cream hover:bg-charcoal-light px-5 py-2.5 rounded-full text-xs font-semibold tracking-wide uppercase transition-colors"
              >
                Admin Panel ✦
              </Link>
            )}
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="border border-cream-dark hover:border-terracotta text-charcoal hover:text-terracotta px-5 py-2.5 rounded-full text-xs font-medium transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* Quick Links Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
          <Link
            href="/account/orders"
            className="bg-white rounded-2xl p-6 border border-cream-dark hover:border-terracotta transition-all shadow-sm group"
          >
            <div className="w-10 h-10 rounded-full bg-terracotta/10 text-terracotta flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              📦
            </div>
            <h3 className="font-heading text-xl font-semibold text-charcoal mb-1">My Orders</h3>
            <p className="text-xs text-charcoal-light">View past orders, track shipments, and download receipts</p>
          </Link>

          <Link
            href="/wishlist"
            className="bg-white rounded-2xl p-6 border border-cream-dark hover:border-terracotta transition-all shadow-sm group"
          >
            <div className="w-10 h-10 rounded-full bg-terracotta/10 text-terracotta flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              ♥
            </div>
            <h3 className="font-heading text-xl font-semibold text-charcoal mb-1">My Wishlist</h3>
            <p className="text-xs text-charcoal-light">Saved handmade pieces synced across your devices</p>
          </Link>

          <Link
            href="/customize"
            className="bg-white rounded-2xl p-6 border border-cream-dark hover:border-terracotta transition-all shadow-sm group"
          >
            <div className="w-10 h-10 rounded-full bg-terracotta/10 text-terracotta flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              ✨
            </div>
            <h3 className="font-heading text-xl font-semibold text-charcoal mb-1">Custom Creations</h3>
            <p className="text-xs text-charcoal-light">Inquire about custom sizes, colors, and artisan commissions</p>
          </Link>
        </div>

        {/* Profile Card */}
        <div className="bg-white rounded-2xl p-8 border border-cream-dark">
          <h2 className="font-heading text-2xl font-semibold text-charcoal mb-4">Patron Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
            <div>
              <p className="text-xs text-charcoal-light uppercase tracking-wider mb-1">Full Name</p>
              <p className="font-medium text-charcoal">{user.name || "N/A"}</p>
            </div>
            <div>
              <p className="text-xs text-charcoal-light uppercase tracking-wider mb-1">Email Address</p>
              <p className="font-medium text-charcoal">{user.email}</p>
            </div>
            <div>
              <p className="text-xs text-charcoal-light uppercase tracking-wider mb-1">Account Role</p>
              <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cream-dark text-charcoal">
                {user.role || "CUSTOMER"}
              </span>
            </div>
            <div>
              <p className="text-xs text-charcoal-light uppercase tracking-wider mb-1">Free Delivery Status</p>
              <p className="text-xs text-sage font-medium">Eligible for free shipping on orders above ₹2,999</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
