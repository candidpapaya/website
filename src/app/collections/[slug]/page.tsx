"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import ProductCard from "@/components/ProductCard";
import { getCategoryOrCollectionBySlug, type Product } from "@/lib/utils";

export default function CollectionPage() {
  const params = useParams();
  const slug = params.slug as string;
  const info = getCategoryOrCollectionBySlug(slug);

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("newest");
  const [maxPrice, setMaxPrice] = useState(20000);

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const queryParam = info?.type === "category" ? `category=${slug}` : `collection=${slug}`;
        const res = await fetch(`/api/products?${queryParam}&maxPrice=${maxPrice}&sort=${sort}`);
        if (res.ok) {
          const data = await res.json();
          setProducts(data);
        }
      } catch (err) {
        console.error("Failed to fetch collection products:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProducts();
  }, [slug, info?.type, sort, maxPrice]);

  if (!info) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <h1 className="font-heading text-4xl font-semibold text-charcoal">Collection Not Found</h1>
        <p className="text-charcoal-light mt-2">The collection you&apos;re looking for doesn&apos;t exist.</p>
      </div>
    );
  }

  return (
    <div>
      {/* Banner */}
      <div className="relative h-48 sm:h-64 lg:h-80 overflow-hidden">
        <Image
          src={info.image}
          alt={info.name}
          fill
          className="object-cover"
          sizes="100vw"
          priority
        />
        <div className="absolute inset-0 bg-black/40" />
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center px-4">
            <h1 className="font-heading text-4xl sm:text-5xl font-bold text-white">{info.name}</h1>
            {"description" in info && info.description && (
              <p className="text-white/80 mt-2 max-w-lg mx-auto text-sm sm:text-base">{info.description}</p>
            )}
          </div>
        </div>
      </div>

      {/* Filters and Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <p className="text-sm text-charcoal-light">{products.length} products</p>
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2">
              <label className="text-sm text-charcoal-light">Max price: ₹{maxPrice.toLocaleString("en-IN")}</label>
              <input
                type="range"
                min={500}
                max={20000}
                step={500}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-32 accent-terracotta"
              />
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="bg-white border border-cream-dark rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-terracotta"
            >
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 py-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="aspect-square bg-cream-dark/60 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <p className="text-center text-charcoal-light py-16">No products match your filters.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
