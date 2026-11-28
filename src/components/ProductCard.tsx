"use client";

import Image from "next/image";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatPrice, type Product } from "@/lib/utils";

export default function ProductCard({ product }: { product: Product }) {
  const { toggleWishlist, isInWishlist } = useCart();
  const inWishlist = isInWishlist(product.id);

  return (
    <div className="group">
      <div className="relative aspect-square rounded-xl overflow-hidden bg-cream-dark mb-3">
        <Link href={`/products/${product.slug}`}>
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover product-image-hover"
            loading="lazy"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.isNew && (
            <span className="bg-charcoal text-cream text-[10px] font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
              New
            </span>
          )}
          {product.salePrice && (
            <span className="bg-terracotta text-white text-[10px] font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
              Sale
            </span>
          )}
        </div>

        {/* Wishlist button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            toggleWishlist(product.id);
          }}
          className="absolute top-3 right-3 p-2 bg-white/80 backdrop-blur-sm rounded-full opacity-0 group-hover:opacity-100 transition-all hover:bg-white"
          aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
        >
          <svg className="w-4 h-4" fill={inWishlist ? "#C67B5C" : "none"} stroke={inWishlist ? "#C67B5C" : "currentColor"} viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>

      <Link href={`/products/${product.slug}`}>
        <h3 className="font-heading text-lg font-medium text-charcoal group-hover:text-terracotta transition-colors leading-tight">
          {product.name}
        </h3>
      </Link>

      <div className="flex items-center gap-2 mt-1">
        <span className="font-medium text-charcoal">
          {formatPrice(product.salePrice ?? product.price)}
        </span>
        {product.salePrice && (
          <span className="text-sm text-charcoal-light/60 line-through">
            {formatPrice(product.price)}
          </span>
        )}
      </div>
    </div>
  );
}
