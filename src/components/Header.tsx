"use client";

import Link from "next/link";
import { useState, useRef, useEffect } from "react";
import { useCart } from "@/context/CartContext";
import { categories, collections } from "@/lib/utils";

export default function Header() {
  const { cartCount, setIsCartOpen, wishlist } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileShopOpen, setMobileShopOpen] = useState(false);
  const megaRef = useRef<HTMLDivElement>(null);
  const megaTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [mobileOpen]);

  const handleMegaEnter = () => {
    if (megaTimeout.current) clearTimeout(megaTimeout.current);
    setMegaOpen(true);
  };

  const handleMegaLeave = () => {
    megaTimeout.current = setTimeout(() => setMegaOpen(false), 200);
  };

  const openSearch = () => {
    window.dispatchEvent(new CustomEvent("openSearch"));
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-sm border-b border-cream-dark">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Mobile hamburger */}
            <button
              className="lg:hidden p-2 -ml-1 text-charcoal hover:text-terracotta transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>

            {/* Desktop nav left */}
            <nav className="hidden lg:flex items-center gap-8 font-body text-sm tracking-wide">
              <Link href="/new-arrivals" className="hover:text-terracotta transition-colors">
                New Arrivals
              </Link>
              <div
                className="relative"
                onMouseEnter={handleMegaEnter}
                onMouseLeave={handleMegaLeave}
                ref={megaRef}
              >
                <button className="hover:text-terracotta transition-colors flex items-center gap-1 py-2">
                  Shop by Collection
                  <svg className={`w-4 h-4 transition-transform ${megaOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {/* Mega dropdown */}
                {megaOpen && (
                  <div className="absolute top-full left-0 mt-1 w-[540px] bg-white rounded-xl shadow-xl border border-cream-dark p-8 grid grid-cols-2 gap-8 z-50">
                    <div>
                      <h3 className="font-heading text-lg font-semibold text-charcoal mb-4">Home Decor</h3>
                      <ul className="space-y-3">
                        {categories.map((cat) => (
                          <li key={cat.slug}>
                            <Link
                              href={`/collections/${cat.slug}`}
                              className="text-charcoal-light hover:text-terracotta transition-colors text-sm block"
                              onClick={() => setMegaOpen(false)}
                            >
                              {cat.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h3 className="font-heading text-lg font-semibold text-charcoal mb-4">Collections</h3>
                      <ul className="space-y-3">
                        {collections.map((col) => (
                          <li key={col.slug}>
                            <Link
                              href={`/collections/${col.slug}`}
                              className="text-charcoal-light hover:text-terracotta transition-colors text-sm block"
                              onClick={() => setMegaOpen(false)}
                            >
                              {col.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
              <Link href="/customize" className="hover:text-terracotta transition-colors">
                Customize
              </Link>
              <Link href="/about-us" className="hover:text-terracotta transition-colors">
                About Us
              </Link>
            </nav>

            {/* Center logo */}
            <Link
              href="/"
              className="absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0 text-center"
            >
              <h1 className="font-heading text-xl sm:text-2xl lg:text-3xl font-bold tracking-tight text-charcoal whitespace-nowrap">
                Artisana Home
              </h1>
            </Link>

            {/* Right icons */}
            <div className="flex items-center gap-1 sm:gap-3">
              <button
                onClick={openSearch}
                aria-label="Search"
                className="p-1.5 sm:p-2 text-charcoal hover:text-terracotta transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </button>
              <Link
                href="/wishlist"
                aria-label="Wishlist"
                className="p-1.5 sm:p-2 text-charcoal hover:text-terracotta transition-colors relative"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                {wishlist.length > 0 && (
                  <span className="absolute 0 top-0.5 right-0.5 bg-terracotta text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </Link>
              <Link
                href="/account"
                aria-label="Account"
                className="p-1.5 sm:p-2 text-charcoal hover:text-terracotta transition-colors hidden sm:block"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
              </Link>
              <button
                onClick={() => setIsCartOpen(true)}
                aria-label="Cart"
                className="p-1.5 sm:p-2 text-charcoal hover:text-terracotta transition-colors relative"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {cartCount > 0 && (
                  <span className="absolute top-0.5 right-0.5 bg-terracotta text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Mobile Drawer (Mounted outside header so backdrop-blur does not clip fixed positioning) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          {/* Slide-in panel */}
          <div className="fixed top-0 left-0 w-80 max-w-[85vw] h-full bg-cream z-50 overflow-y-auto shadow-2xl flex flex-col">
            <div className="p-6 border-b border-cream-dark flex items-center justify-between">
              <h2 className="font-heading text-2xl font-bold text-charcoal">Artisana Home</h2>
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="p-2 text-charcoal hover:text-terracotta transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <nav className="p-6 space-y-1 flex-1">
              <Link
                href="/new-arrivals"
                className="block py-3 text-charcoal hover:text-terracotta font-medium transition-colors border-b border-cream-dark/60 text-base"
                onClick={() => setMobileOpen(false)}
              >
                New Arrivals
              </Link>

              <div className="border-b border-cream-dark/60 py-2">
                <button
                  onClick={() => setMobileShopOpen(!mobileShopOpen)}
                  className="flex items-center justify-between w-full py-2 text-charcoal hover:text-terracotta font-medium transition-colors text-base"
                >
                  Shop by Collection
                  <svg className={`w-4 h-4 transition-transform ${mobileShopOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {mobileShopOpen && (
                  <div className="pl-4 pb-2 pt-1 space-y-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-warm-brown mb-2">Home Decor</p>
                      <ul className="space-y-2">
                        {categories.map((cat) => (
                          <li key={cat.slug}>
                            <Link
                              href={`/collections/${cat.slug}`}
                              className="block text-sm text-charcoal-light hover:text-terracotta transition-colors py-1"
                              onClick={() => setMobileOpen(false)}
                            >
                              {cat.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-warm-brown mb-2">Collections</p>
                      <ul className="space-y-2">
                        {collections.map((col) => (
                          <li key={col.slug}>
                            <Link
                              href={`/collections/${col.slug}`}
                              className="block text-sm text-charcoal-light hover:text-terracotta transition-colors py-1"
                              onClick={() => setMobileOpen(false)}
                            >
                              {col.name}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </div>

              <Link
                href="/customize"
                className="block py-3 text-charcoal hover:text-terracotta font-medium transition-colors border-b border-cream-dark/60 text-base"
                onClick={() => setMobileOpen(false)}
              >
                Customize
              </Link>
              <Link
                href="/about-us"
                className="block py-3 text-charcoal hover:text-terracotta font-medium transition-colors border-b border-cream-dark/60 text-base"
                onClick={() => setMobileOpen(false)}
              >
                About Us
              </Link>
              <Link
                href="/contact"
                className="block py-3 text-charcoal hover:text-terracotta font-medium transition-colors text-base"
                onClick={() => setMobileOpen(false)}
              >
                Contact
              </Link>
            </nav>

            <div className="p-6 bg-cream-dark/40 border-t border-cream-dark">
              <p className="text-xs text-charcoal-light">Free shipping on orders above ₹2,999</p>
              <p className="text-xs text-charcoal-light mt-1">📞 +91 98765 43210</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
