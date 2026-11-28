"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { type Product } from "@/lib/utils";
import ProductCard from "@/components/ProductCard";

export default function WishlistPage() {
  const { wishlist } = useCart();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchWishlistProducts() {
      if (wishlist.length === 0) {
        setProducts([]);
        setLoading(false);
        return;
      }
      try {
        const res = await fetch("/api/products");
        if (res.ok) {
          const all = await res.json();
          const filtered = all.filter((p: Product) => wishlist.includes(p.id));
          setProducts(filtered);
        }
      } catch (err) {
        console.error("Failed to fetch wishlist products:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchWishlistProducts();
  }, [wishlist]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-10">
        <h1 className="font-heading text-4xl sm:text-5xl font-semibold text-charcoal">Your Wishlist</h1>
        <p className="text-charcoal-light mt-2">
          {products.length} {products.length === 1 ? "item" : "items"} saved for later
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="aspect-square bg-cream-dark/60 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-cream-dark">
          <div className="w-14 h-14 bg-cream-dark text-terracotta rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </div>
          <h2 className="font-heading text-2xl font-semibold text-charcoal mb-2">Your Wishlist is Empty</h2>
          <p className="text-charcoal-light text-sm max-w-sm mx-auto mb-6">
            Tap the heart icon on any product to save it here while you decide.
          </p>
          <Link
            href="/new-arrivals"
            className="inline-block bg-charcoal text-cream px-8 py-3 rounded-full text-sm font-medium hover:bg-charcoal-light transition-colors"
          >
            Browse New Arrivals
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
