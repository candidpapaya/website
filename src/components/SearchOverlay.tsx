"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { formatPrice, type Product } from "@/lib/utils";

export default function SearchOverlay() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handler = () => {
      setOpen(true);
      setTimeout(() => inputRef.current?.focus(), 100);
    };
    window.addEventListener("openSearch", handler);
    return () => window.removeEventListener("openSearch", handler);
  }, []);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/products?search=${encodeURIComponent(query.trim())}&limit=8`);
        if (res.ok) {
          const data = await res.json();
          setResults(data);
        }
      } catch (err) {
        console.error("Search fetch error:", err);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-cream/98 z-[80] flex flex-col animate-[fadeIn_0.2s_ease-out]">
      <div className="max-w-2xl mx-auto w-full px-4 pt-20">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-heading text-3xl font-semibold">Search</h2>
          <button
            onClick={() => { setOpen(false); setQuery(""); }}
            className="p-2 hover:text-terracotta transition-colors"
            aria-label="Close search"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="relative">
          <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-charcoal-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search for handmade decor..."
            className="w-full bg-white border border-cream-dark rounded-xl pl-12 pr-4 py-4 text-lg focus:outline-none focus:border-terracotta transition-colors"
          />
        </div>

        {/* Results */}
        <div className="mt-6 space-y-3 max-h-[60vh] overflow-y-auto">
          {loading && (
            <p className="text-center text-charcoal-light py-6 text-sm">Searching our collection...</p>
          )}

          {!loading && results.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.slug}`}
              onClick={() => { setOpen(false); setQuery(""); }}
              className="flex items-center gap-4 p-3 rounded-xl hover:bg-cream-dark transition-colors bg-white/50 border border-cream-dark/50"
            >
              <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-cream-dark flex-shrink-0">
                <Image src={product.images[0]} alt={product.name} fill className="object-cover" sizes="56px" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-heading font-medium text-charcoal truncate">{product.name}</h3>
                <p className="text-xs text-charcoal-light mt-0.5">
                  {formatPrice(product.salePrice ?? product.price)}
                </p>
              </div>
              <span className="text-xs text-terracotta font-medium pr-2">View →</span>
            </Link>
          ))}

          {!loading && query.trim().length >= 2 && results.length === 0 && (
            <p className="text-center text-charcoal-light py-8">No decor pieces found for &ldquo;{query}&rdquo;</p>
          )}
        </div>
      </div>
    </div>
  );
}
