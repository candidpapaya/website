"use client";

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { useSession } from "next-auth/react";
import type { CartItem, Product } from "@/lib/utils";

type CartContextType = {
  items: CartItem[];
  wishlist: number[];
  addToCart: (product: Product, size: string, color: string, qty?: number) => void;
  removeFromCart: (productId: number, size: string, color: string) => void;
  updateQuantity: (productId: number, size: string, color: string, qty: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: number) => void;
  isInWishlist: (productId: number) => boolean;
  cartCount: number;
  cartTotal: number;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const [items, setItems] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const savedCart = localStorage.getItem("cart");
      const savedWishlist = localStorage.getItem("wishlist");
      if (savedCart) setItems(JSON.parse(savedCart));
      if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
    } catch (e) {
      console.error("Cart localStorage load error:", e);
    }
    setHydrated(true);
  }, []);

  // Save cart to localStorage
  useEffect(() => {
    if (hydrated) localStorage.setItem("cart", JSON.stringify(items));
  }, [items, hydrated]);

  // Save wishlist to localStorage
  useEffect(() => {
    if (hydrated) localStorage.setItem("wishlist", JSON.stringify(wishlist));
  }, [wishlist, hydrated]);

  // Sync wishlist with database on login
  useEffect(() => {
    if (status === "authenticated" && hydrated) {
      async function syncWishlist() {
        try {
          const localList = wishlist;
          if (localList.length > 0) {
            // Merge local to DB
            const res = await fetch("/api/wishlist", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ productIds: localList }),
            });
            if (res.ok) {
              const data = await res.json();
              setWishlist(data.wishlist || []);
            }
          } else {
            // Fetch DB wishlist
            const res = await fetch("/api/wishlist");
            if (res.ok) {
              const data = await res.json();
              setWishlist(data.wishlist || []);
            }
          }
        } catch (err) {
          console.error("Wishlist sync error:", err);
        }
      }
      syncWishlist();
    }
  }, [status, hydrated]);

  const addToCart = useCallback((product: Product, size: string, color: string, qty = 1) => {
    setItems((prev) => {
      const existing = prev.find(
        (i) => i.product.id === product.id && i.selectedSize === size && i.selectedColor === color
      );
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id && i.selectedSize === size && i.selectedColor === color
            ? { ...i, quantity: i.quantity + qty }
            : i
        );
      }
      return [...prev, { product, quantity: qty, selectedSize: size, selectedColor: color }];
    });
    setIsCartOpen(true);
  }, []);

  const removeFromCart = useCallback((productId: number, size: string, color: string) => {
    setItems((prev) => prev.filter((i) => !(i.product.id === productId && i.selectedSize === size && i.selectedColor === color)));
  }, []);

  const updateQuantity = useCallback((productId: number, size: string, color: string, qty: number) => {
    if (qty < 1) return;
    setItems((prev) =>
      prev.map((i) =>
        i.product.id === productId && i.selectedSize === size && i.selectedColor === color
          ? { ...i, quantity: qty }
          : i
      )
    );
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const toggleWishlist = useCallback((productId: number) => {
    setWishlist((prev) => {
      const nextList = prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId];
      return nextList;
    });

    if (status === "authenticated") {
      fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      }).catch((err) => console.error("DB wishlist toggle error:", err));
    }
  }, [status]);

  const isInWishlist = useCallback((productId: number) => wishlist.includes(productId), [wishlist]);

  const cartCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const cartTotal = items.reduce(
    (sum, i) => sum + (i.product.salePrice ?? i.product.price) * i.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items,
        wishlist,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        isInWishlist,
        cartCount,
        cartTotal,
        isCartOpen,
        setIsCartOpen,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
