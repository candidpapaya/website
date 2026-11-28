import products from "@/data/products.json";

export type Product = {
  id: number;
  name: string;
  slug: string;
  category: string;
  categoryName?: string;
  categoryId?: string;
  collection: string;
  collectionName?: string;
  collectionId?: string;
  price: number;
  salePrice: number | null;
  images: string[];
  description: string;
  isNew: boolean;
  isBestseller: boolean;
  stock?: number;
  sizes: string[];
  colors: string[];
};

export type CartItem = {
  product: Product;
  quantity: number;
  selectedSize: string;
  selectedColor: string;
};

export type WishlistItem = {
  productId: number;
};

export function getAllProducts(): Product[] {
  return products as Product[];
}

export function getProductBySlug(slug: string): Product | undefined {
  return (products as Product[]).find((p) => p.slug === slug);
}

export function getProductsByCategory(category: string): Product[] {
  return (products as Product[]).filter((p) => p.category === category);
}

export function getProductsByCollection(collection: string): Product[] {
  return (products as Product[]).filter((p) => p.collection === collection);
}

export function getNewArrivals(): Product[] {
  return (products as Product[]).filter((p) => p.isNew);
}

export function formatPrice(price: number): string {
  return `₹${price.toLocaleString("en-IN")}`;
}

export const categories = [
  {
    name: "Wall Art Work",
    slug: "wall-art-work",
    image: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800&q=80",
  },
  {
    name: "Dining Table Decor",
    slug: "dining-table-decor",
    image: "https://images.unsplash.com/photo-1615529182904-14819c35db37?w=800&q=80",
  },
  {
    name: "Shelves Decor",
    slug: "shelves-decor",
    image: "https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?w=800&q=80",
  },
  {
    name: "Candle / Candle Holder",
    slug: "candle-holders",
    image: "https://images.unsplash.com/photo-1602028915047-37269d1a73f7?w=800&q=80",
  },
  {
    name: "Desk Accessories",
    slug: "desk-accessories",
    image: "https://images.unsplash.com/photo-1586281380117-5a60ae2050cc?w=800&q=80",
  },
  {
    name: "Plant Holders",
    slug: "plant-holders",
    image: "https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=800&q=80",
  },
];

export const collections = [
  {
    name: "Geometry",
    slug: "geometry",
    description: "Clean lines and bold shapes inspired by sacred geometry and modern architecture.",
    image: "https://images.unsplash.com/photo-1594040226829-7f251ab46d80?w=800&q=80",
  },
  {
    name: "Paper Mache",
    slug: "paper-mache",
    description: "Traditional Kashmiri paper mache art reimagined for the contemporary home.",
    image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&q=80",
  },
  {
    name: "Textured Layers",
    slug: "textured-layers",
    description: "Organic textures and layered surfaces that bring depth and warmth to any space.",
    image: "https://images.unsplash.com/photo-1584589167171-541ce45f1eea?w=800&q=80",
  },
];

export function getCategoryOrCollectionBySlug(slug: string) {
  const cat = categories.find((c) => c.slug === slug);
  if (cat) return { ...cat, type: "category" as const };
  const col = collections.find((c) => c.slug === slug);
  if (col) return { ...col, type: "collection" as const };
  return undefined;
}

export function getProductsForSlug(slug: string): Product[] {
  const cat = categories.find((c) => c.slug === slug);
  if (cat) return getProductsByCategory(slug);
  const col = collections.find((c) => c.slug === slug);
  if (col) return getProductsByCollection(slug);
  return [];
}
