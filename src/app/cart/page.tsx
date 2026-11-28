"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const { items, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 bg-cream-dark text-charcoal-light/60 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
        </div>
        <h1 className="font-heading text-3xl font-semibold text-charcoal mb-2">Your Cart is Empty</h1>
        <p className="text-charcoal-light text-sm max-w-sm mx-auto mb-6">
          Looks like you haven&apos;t added any handmade treasures yet.
        </p>
        <Link
          href="/new-arrivals"
          className="inline-block bg-charcoal text-cream px-8 py-3 rounded-full text-sm font-medium hover:bg-charcoal-light transition-colors"
        >
          Explore New Arrivals
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-charcoal mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div
              key={`${item.product.id}-${item.selectedSize}-${item.selectedColor}`}
              className="bg-white rounded-2xl p-5 border border-cream-dark flex flex-col sm:flex-row gap-5 items-start sm:items-center"
            >
              <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-cream-dark flex-shrink-0">
                <Image
                  src={item.product.images[0]}
                  alt={item.product.name}
                  fill
                  className="object-cover"
                  sizes="96px"
                />
              </div>

              <div className="flex-1 min-w-0">
                <Link href={`/products/${item.product.slug}`} className="hover:text-terracotta">
                  <h3 className="font-heading text-lg font-semibold text-charcoal truncate">{item.product.name}</h3>
                </Link>
                <p className="text-xs text-charcoal-light mt-1">
                  Size: <span className="text-charcoal font-medium">{item.selectedSize}</span> · Color:{" "}
                  <span className="text-charcoal font-medium">{item.selectedColor}</span>
                </p>
                <p className="text-base font-semibold text-charcoal mt-2">
                  {formatPrice(item.product.salePrice ?? item.product.price)}
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-6 w-full sm:w-auto">
                <div className="flex items-center border border-cream-dark rounded-lg">
                  <button
                    onClick={() => updateQuantity(item.product.id, item.selectedSize, item.selectedColor, item.quantity - 1)}
                    className="px-3 py-1.5 text-sm hover:text-terracotta disabled:opacity-30"
                    disabled={item.quantity <= 1}
                  >
                    −
                  </button>
                  <span className="px-3 text-sm font-medium">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.product.id, item.selectedSize, item.selectedColor, item.quantity + 1)}
                    className="px-3 py-1.5 text-sm hover:text-terracotta"
                  >
                    +
                  </button>
                </div>

                <button
                  onClick={() => removeFromCart(item.product.id, item.selectedSize, item.selectedColor)}
                  className="text-xs text-charcoal-light hover:text-terracotta underline"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}

          <div className="flex justify-between items-center pt-2">
            <button onClick={clearCart} className="text-xs text-charcoal-light hover:text-terracotta underline">
              Clear All Items
            </button>
            <Link href="/new-arrivals" className="text-xs text-terracotta hover:underline font-medium">
              ← Continue Shopping
            </Link>
          </div>
        </div>

        {/* Order Summary */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-cream-dark h-fit space-y-6">
          <h2 className="font-heading text-2xl font-semibold text-charcoal">Order Summary</h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-charcoal-light">
              <span>Subtotal</span>
              <span className="text-charcoal font-medium">{formatPrice(cartTotal)}</span>
            </div>
            <div className="flex justify-between text-charcoal-light">
              <span>Estimated Shipping</span>
              <span className="text-sage font-medium">
                {cartTotal >= 2999 ? "FREE" : "₹199"}
              </span>
            </div>
            {cartTotal < 2999 && (
              <p className="text-xs text-terracotta">
                Add {formatPrice(2999 - cartTotal)} more to qualify for Free Shipping!
              </p>
            )}
            <div className="border-t border-cream-dark pt-4 flex justify-between text-base">
              <span className="font-heading font-semibold text-charcoal text-lg">Total</span>
              <span className="font-heading font-bold text-charcoal text-xl">
                {formatPrice(cartTotal >= 2999 ? cartTotal : cartTotal + 199)}
              </span>
            </div>
          </div>

          <Link
            href="/checkout"
            className="block w-full bg-charcoal text-cream text-center py-3.5 rounded-full font-medium text-sm hover:bg-charcoal-light transition-colors"
          >
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
}
