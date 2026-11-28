import type { Metadata } from "next";
import ProductCard from "@/components/ProductCard";
import prisma from "@/lib/prisma";
import { formatDbProduct } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "New Arrivals — Artisana Home",
  description: "Discover the latest handcrafted home decor pieces from Artisana Home. Freshly crafted by our artisans.",
  openGraph: {
    title: "New Arrivals — Artisana Home",
    description: "Discover the latest handcrafted home decor pieces from Artisana Home.",
  },
};

export default async function NewArrivalsPage() {
  const dbProducts = await prisma.product.findMany({
    where: { isNew: true },
    orderBy: { createdAt: "desc" },
    include: {
      category: true,
      collection: true,
      images: { orderBy: { order: "asc" } },
    },
  });

  const products = dbProducts.map(formatDbProduct);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-10">
        <h1 className="font-heading text-4xl sm:text-5xl font-semibold text-charcoal">New Arrivals</h1>
        <p className="text-charcoal-light mt-2">Freshly crafted pieces, straight from our artisans&apos; workshops</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
}
