import Link from "next/link";
import Image from "next/image";
import HeroSlider from "@/components/HeroSlider";
import ProductCard from "@/components/ProductCard";
import CollectionCard from "@/components/CollectionCard";
import ReviewSlider from "@/components/ReviewSlider";
import { categories, collections, getNewArrivals } from "@/lib/utils";
import prisma from "@/lib/prisma";
import { formatDbProduct } from "@/lib/api-helpers";

export const dynamic = "force-dynamic";

const instagramImages = [
  "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=500&q=80",
  "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=500&q=80",
  "https://images.unsplash.com/photo-1615529182904-14819c35db37?w=500&q=80",
  "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=500&q=80",
  "https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?w=500&q=80",
  "https://images.unsplash.com/photo-1602028915047-37269d1a73f7?w=500&q=80",
];

export default async function HomePage() {
  let newArrivals: any[] = [];
  try {
    const dbProducts = await prisma.product.findMany({
      where: { isNew: true },
      take: 4,
      orderBy: { createdAt: "desc" },
      include: {
        category: true,
        collection: true,
        images: { orderBy: { order: "asc" } },
      },
    });
    newArrivals = dbProducts.map(formatDbProduct);
  } catch (err) {
    console.error("HomePage db fetch fallback:", err);
    newArrivals = getNewArrivals().slice(0, 4);
  }

  return (
    <>
      {/* Hero Slider */}
      <HeroSlider />

      {/* New Arrivals */}
      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-charcoal">New Arrivals</h2>
              <p className="text-charcoal-light mt-2">Freshly crafted pieces for your home</p>
            </div>
            <Link href="/new-arrivals" className="text-sm text-terracotta hover:text-terracotta-dark font-medium transition-colors hidden sm:block">
              View all →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          <div className="text-center mt-8 sm:hidden">
            <Link href="/new-arrivals" className="text-sm text-terracotta hover:text-terracotta-dark font-medium transition-colors">
              View all →
            </Link>
          </div>
        </div>
      </section>

      {/* Shop by Home Decor Categories */}
      <section className="py-16 sm:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-charcoal">Shop by Home Decor</h2>
            <p className="text-charcoal-light mt-2">Find the perfect accent for every corner</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-6">
            {categories.map((cat) => (
              <CollectionCard key={cat.slug} name={cat.name} slug={cat.slug} image={cat.image} />
            ))}
          </div>
        </div>
      </section>

      {/* Our Collections */}
      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-charcoal">Our Collections</h2>
            <p className="text-charcoal-light mt-2">Curated themes that tell a story</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
            {collections.map((col) => (
              <CollectionCard
                key={col.slug}
                name={col.name}
                slug={col.slug}
                image={col.image}
                description={col.description}
                large
              />
            ))}
          </div>
        </div>
      </section>

      {/* Customize Banner */}
      <section className="relative py-20 sm:py-32 overflow-hidden">
        <Image
          src="https://images.unsplash.com/photo-1615529328331-f8917597711f?w=1600&q=80"
          alt="Customize your piece"
          fill
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-charcoal/60" />
        <div className="relative z-10 max-w-3xl mx-auto text-center px-4">
          <h2 className="font-heading text-4xl sm:text-5xl font-bold text-white">Make It Yours</h2>
          <p className="text-white/80 text-lg mt-4 max-w-xl mx-auto">
            Want a custom size, color, or design? We work with you to create bespoke pieces that fit your space perfectly.
          </p>
          <Link
            href="/customize"
            className="inline-block mt-8 bg-terracotta hover:bg-terracotta-dark text-white px-8 py-3.5 rounded-full font-medium text-sm tracking-wide transition-colors"
          >
            Customize Your Piece
          </Link>
        </div>
      </section>

      {/* Our Story */}
      <section className="py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="relative aspect-[4/5] rounded-xl overflow-hidden bg-cream-dark">
              <Image
                src="https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&q=80"
                alt="Artisan at work with ceramic clay"
                fill
                className="object-cover"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>
            <div className="lg:pl-8">
              <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-charcoal mb-6">Our Story</h2>
              <p className="text-charcoal-light leading-relaxed mb-4">
                At Artisana Home, every piece begins as a vision shared between our designers and master artisans.
                Working from small studios and workshops across India, our craftspeople bring decades of inherited
                skill to each creation.
              </p>
              <p className="text-charcoal-light leading-relaxed mb-6">
                We believe that handmade decor carries a warmth that mass-produced items simply cannot replicate.
                Each brushstroke, each fold, each weld is a testament to human creativity and dedication.
              </p>
              <Link
                href="/about-us"
                className="inline-block bg-charcoal text-cream px-8 py-3 rounded-full text-sm font-medium hover:bg-charcoal-light transition-colors"
              >
                About Us
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Customer Reviews */}
      <ReviewSlider />

      {/* Instagram Gallery */}
      <section className="py-12">
        <div className="text-center mb-8">
          <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-charcoal">Follow Us @artisanahome</h2>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1">
          {instagramImages.map((img, i) => (
            <div key={i} className="relative aspect-square overflow-hidden group">
              <Image
                src={img}
                alt={`Instagram decor post ${i + 1}`}
                fill
                className="object-cover group-hover:scale-110 transition-transform duration-500"
                sizes="(max-width: 640px) 33vw, 16vw"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/30 transition-colors flex items-center justify-center">
                <svg className="w-6 h-6 text-white opacity-0 group-hover:opacity-100 transition-opacity" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                </svg>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
