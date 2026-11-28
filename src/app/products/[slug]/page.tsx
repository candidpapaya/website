"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { formatPrice, type Product } from "@/lib/utils";
import { useCart } from "@/context/CartContext";
import ProductCard from "@/components/ProductCard";

export default function ProductPage() {
  const params = useParams();
  const slug = params.slug as string;

  const { addToCart, toggleWishlist, isInWishlist } = useCart();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const [mainImage, setMainImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    async function loadProduct() {
      setLoading(true);
      try {
        const res = await fetch(`/api/products/${slug}`);
        if (res.ok) {
          const data = await res.json();
          setProduct(data.product);
          setRelatedProducts(data.related || []);
          if (data.product?.sizes?.[0]) setSelectedSize(data.product.sizes[0]);
          if (data.product?.colors?.[0]) setSelectedColor(data.product.colors[0]);
        }
      } catch (err) {
        console.error("Failed to fetch product:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProduct();
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <p className="text-charcoal-light">Loading handcrafted piece...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <h1 className="font-heading text-4xl font-semibold text-charcoal">Product Not Found</h1>
        <p className="text-charcoal-light mt-2">The product you&apos;re looking for doesn&apos;t exist.</p>
        <Link href="/new-arrivals" className="inline-block mt-6 text-terracotta hover:text-terracotta-dark font-medium">
          Browse products →
        </Link>
      </div>
    );
  }

  const inWishlist = isInWishlist(product.id);
  const currentSize = selectedSize || product.sizes[0] || "Standard";
  const currentColor = selectedColor || product.colors[0] || "Natural";

  const handleAddToCart = () => {
    addToCart(product, currentSize, currentColor, quantity);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-16">
      {/* Breadcrumb */}
      <nav className="text-sm text-charcoal-light mb-8">
        <Link href="/" className="hover:text-terracotta">Home</Link>
        <span className="mx-2">/</span>
        <Link href={`/collections/${product.category}`} className="hover:text-terracotta capitalize">
          {product.category.replace(/-/g, " ")}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-charcoal">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-16">
        {/* Images */}
        <div>
          <div
            className={`relative aspect-square rounded-xl overflow-hidden bg-cream-dark mb-4 cursor-zoom-in ${zoomed ? "cursor-zoom-out" : ""}`}
            onClick={() => setZoomed(!zoomed)}
          >
            <Image
              src={product.images[mainImage] || product.images[0]}
              alt={product.name}
              fill
              className={`object-cover transition-transform duration-300 ${zoomed ? "scale-150" : ""}`}
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
            {product.salePrice && (
              <span className="absolute top-4 left-4 bg-terracotta text-white text-xs font-semibold px-3 py-1.5 rounded-full uppercase tracking-wider">
                Sale
              </span>
            )}
          </div>
          <div className="flex gap-3 overflow-x-auto pb-2">
            {product.images.map((img, i) => (
              <button
                key={i}
                onClick={() => { setMainImage(i); setZoomed(false); }}
                className={`relative w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors flex-shrink-0 ${i === mainImage ? "border-terracotta" : "border-transparent hover:border-cream-dark"}`}
              >
                <Image src={img} alt={`${product.name} view ${i + 1}`} fill className="object-cover" sizes="80px" />
              </button>
            ))}
          </div>
        </div>

        {/* Details */}
        <div>
          <div className="flex items-start gap-2 mb-2">
            {product.isNew && (
              <span className="bg-charcoal text-cream text-[10px] font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">New</span>
            )}
            {product.isBestseller && (
              <span className="bg-gold/20 text-warm-brown text-[10px] font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">Bestseller</span>
            )}
          </div>

          <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-charcoal">{product.name}</h1>

          <div className="flex items-center gap-3 mt-4">
            <span className="font-heading text-2xl font-semibold text-charcoal">
              {formatPrice(product.salePrice ?? product.price)}
            </span>
            {product.salePrice && (
              <span className="text-lg text-charcoal-light/60 line-through">{formatPrice(product.price)}</span>
            )}
            {product.salePrice && (
              <span className="text-sm text-terracotta font-medium">
                Save {Math.round(((product.price - product.salePrice) / product.price) * 100)}%
              </span>
            )}
          </div>

          <p className="text-charcoal-light leading-relaxed mt-6">{product.description}</p>

          {/* Size */}
          {product.sizes && product.sizes.length > 0 && (
            <div className="mt-8">
              <label className="block text-sm font-medium text-charcoal mb-3">Size</label>
              <div className="flex flex-wrap gap-2">
                {product.sizes.map((size) => (
                  <button
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`px-4 py-2 text-sm rounded-lg border transition-colors ${
                      currentSize === size
                        ? "border-terracotta bg-terracotta/5 text-terracotta"
                        : "border-cream-dark hover:border-charcoal-light"
                    }`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Color */}
          {product.colors && product.colors.length > 0 && (
            <div className="mt-6">
              <label className="block text-sm font-medium text-charcoal mb-3">Color</label>
              <div className="flex flex-wrap gap-2">
                {product.colors.map((color) => (
                  <button
                    key={color}
                    onClick={() => setSelectedColor(color)}
                    className={`px-4 py-2 text-sm rounded-lg border transition-colors ${
                      currentColor === color
                        ? "border-terracotta bg-terracotta/5 text-terracotta"
                        : "border-cream-dark hover:border-charcoal-light"
                    }`}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Quantity */}
          <div className="mt-6">
            <label className="block text-sm font-medium text-charcoal mb-3">Quantity</label>
            <div className="flex items-center border border-cream-dark rounded-lg w-fit">
              <button
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="px-4 py-2.5 text-lg hover:text-terracotta disabled:opacity-40"
                disabled={quantity <= 1}
              >
                −
              </button>
              <span className="px-4 py-2.5 font-medium min-w-[3rem] text-center">{quantity}</span>
              <button
                onClick={() => setQuantity(quantity + 1)}
                className="px-4 py-2.5 text-lg hover:text-terracotta"
              >
                +
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-8">
            <button
              onClick={handleAddToCart}
              className="flex-1 bg-charcoal text-cream py-3.5 rounded-full font-medium hover:bg-charcoal-light transition-colors"
            >
              Add to Cart
            </button>
            <button
              onClick={() => toggleWishlist(product.id)}
              className={`p-3.5 rounded-full border transition-colors ${
                inWishlist ? "border-terracotta bg-terracotta/5" : "border-cream-dark hover:border-terracotta"
              }`}
              aria-label={inWishlist ? "Remove from wishlist" : "Add to wishlist"}
            >
              <svg className="w-5 h-5" fill={inWishlist ? "#C67B5C" : "none"} stroke={inWishlist ? "#C67B5C" : "currentColor"} viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
            </button>
          </div>

          {/* Info boxes */}
          <div className="mt-8 space-y-3">
            <div className="flex items-start gap-3 p-4 bg-white rounded-xl">
              <svg className="w-5 h-5 text-terracotta mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
              </svg>
              <div>
                <p className="text-sm font-medium text-charcoal">Handmade / Made to Order</p>
                <p className="text-xs text-charcoal-light mt-0.5">Each piece is individually crafted. Please allow 5–7 business days for creation.</p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 bg-white rounded-xl">
              <svg className="w-5 h-5 text-terracotta mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8" />
              </svg>
              <div>
                <p className="text-sm font-medium text-charcoal">Free Shipping</p>
                <p className="text-xs text-charcoal-light mt-0.5">Free shipping on orders above ₹2,999. Carefully packed to ensure safe delivery.</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 sm:mt-28">
          <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-charcoal mb-8">You May Also Like</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-6">
            {relatedProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
