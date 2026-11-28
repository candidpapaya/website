"use client";

import Link from "next/link";
import { useState } from "react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setSubscribed(true);
        setEmail("");
      } else {
        setErrorMsg(data.error || "Failed to subscribe. Please try again.");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <footer className="bg-charcoal text-cream/90">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <h3 className="font-heading text-2xl font-bold text-white mb-3">Artisana Home</h3>
            <p className="text-cream/60 text-sm leading-relaxed mb-5">
              Handcrafted home decor that tells a story. Each piece is made with love by skilled artisans,
              bringing warmth and character to your living spaces.
            </p>
            <div className="flex gap-4">
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="text-cream/60 hover:text-terracotta transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
              </a>
              <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="text-cream/60 hover:text-terracotta transition-colors">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading text-lg font-semibold text-white mb-4">Quick Links</h4>
            <ul className="space-y-2.5">
              {[
                { name: "New Arrivals", href: "/new-arrivals" },
                { name: "Shop by Collection", href: "/collections/wall-art-work" },
                { name: "Customize", href: "/customize" },
                { name: "About Us", href: "/about-us" },
                { name: "Contact", href: "/contact" },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-sm text-cream/60 hover:text-terracotta transition-colors">
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h4 className="font-heading text-lg font-semibold text-white mb-4">Policies</h4>
            <ul className="space-y-2.5">
              {["Privacy Policy", "Terms of Service", "Shipping Policy", "Refund Policy"].map((policy) => (
                <li key={policy}>
                  <Link href="/contact" className="text-sm text-cream/60 hover:text-terracotta transition-colors">
                    {policy}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter & Contact */}
          <div>
            <h4 className="font-heading text-lg font-semibold text-white mb-4">Stay Connected</h4>
            {subscribed ? (
              <p className="text-sm text-sage">Thank you for subscribing! ✦</p>
            ) : (
              <form onSubmit={handleSubscribe} className="mb-6">
                <p className="text-sm text-cream/60 mb-3">Subscribe for new arrivals and exclusive offers.</p>
                <div className="flex">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email"
                    required
                    className="flex-1 bg-white/10 border border-white/20 rounded-l-lg px-3 py-2 text-sm text-cream placeholder-cream/40 focus:outline-none focus:border-terracotta"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-terracotta hover:bg-terracotta-dark text-white px-4 py-2 rounded-r-lg text-sm font-medium transition-colors disabled:opacity-50"
                  >
                    {loading ? "..." : "Join"}
                  </button>
                </div>
                {errorMsg && <p className="text-xs text-red-400 mt-1.5">{errorMsg}</p>}
              </form>
            )}
            <div className="space-y-2 text-sm text-cream/60">
              <p>📞 +91 98765 43210</p>
              <p>✉ hello@artisanahome.com</p>
              <p>📍 Artisan Lane, Jaipur, Rajasthan 302001</p>
            </div>
          </div>
        </div>

        <div className="border-t border-white/10 mt-12 pt-8 text-center">
          <p className="text-xs text-cream/40">
            © {new Date().getFullYear()} Artisana Home. All rights reserved. Handmade with ♥ in India.
          </p>
        </div>
      </div>
    </footer>
  );
}
