import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us — Artisana Home",
  description: "Learn about the heritage, master artisans, and sustainable values behind Artisana Home.",
};

const processSteps = [
  {
    step: "01",
    title: "Sourcing & Conception",
    description:
      "We source indigenous raw materials — raw terracotta clay from Rajasthan, organic reclaimed mulberry paper from Kashmir, and recycled brass. Every concept honors timeless design geometry.",
    image: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=600&q=80",
  },
  {
    step: "02",
    title: "Handcrafted Shaping",
    description:
      "Our pieces are not stamped out by automated factory lines. They are thrown on potter's wheels, molded by hand, chiselled, and carefully dried naturally in shaded courtyards.",
    image: "https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=600&q=80",
  },
  {
    step: "03",
    title: "Artisanal Glaze & Detailing",
    description:
      "Master painters apply mineral pigments, organic lacquers, and textured glazes with fine squirrel-hair brushes before kiln firing or protective curing.",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80",
  },
];

const artisans = [
  {
    name: "Master Ramnarayan Prajapati",
    role: "Master Ceramist & Potter",
    location: "Jaipur, Rajasthan",
    image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&q=80",
  },
  {
    name: "Farooq Ahmad Mir",
    role: "Paper Mache Craftsman",
    location: "Srinagar, Kashmir",
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=500&q=80",
  },
  {
    name: "Kavita Devi",
    role: "Textile & Macrame Weaver",
    location: "Varanasi, Uttar Pradesh",
    image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=500&q=80",
  },
];

export default function AboutUsPage() {
  return (
    <div className="py-12 sm:py-20">
      {/* Hero Story */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          <div>
            <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">Our Heritage & Soul</span>
            <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-semibold text-charcoal mt-3 leading-tight">
              Honoring centuries of craft, shaped for modern living.
            </h1>
            <p className="text-charcoal-light mt-6 leading-relaxed text-base sm:text-lg">
              Artisana Home was born out of a quiet rebellion against mass-produced homogeneity. In a world full of disposable plastic and flat-pack monotony, we yearned for objects that breathe — objects that bear the gentle imprint of human hands.
            </p>
            <p className="text-charcoal-light mt-4 leading-relaxed text-base sm:text-lg">
              We partner directly with multi-generational artisan clusters across India, providing fair living wages, ethical working conditions, and a global canvas for their unparalleled heritage skills.
            </p>
          </div>
          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-lg bg-cream-dark">
            <Image
              src="https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1000&q=80"
              alt="Artisana Home interior styling"
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
              priority
            />
          </div>
        </div>

        {/* 3 Step Process */}
        <div className="mt-24 sm:mt-32">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">How It&apos;s Made</span>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-charcoal mt-2">
              The 3-Step Craft Process
            </h2>
            <p className="text-charcoal-light mt-3">From raw earth to your sacred living spaces.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {processSteps.map((step) => (
              <div key={step.step} className="bg-white rounded-2xl p-6 border border-cream-dark flex flex-col">
                <div className="relative aspect-[4/3] rounded-xl overflow-hidden mb-6 bg-cream-dark">
                  <Image src={step.image} alt={step.title} fill className="object-cover" sizes="33vw" />
                  <span className="absolute top-3 left-3 bg-charcoal text-cream text-xs font-bold px-2.5 py-1 rounded-full">
                    {step.step}
                  </span>
                </div>
                <h3 className="font-heading text-2xl font-semibold text-charcoal mb-2">{step.title}</h3>
                <p className="text-charcoal-light text-sm leading-relaxed flex-1">{step.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Core Values */}
        <div className="mt-24 sm:mt-32 bg-cream-dark/50 rounded-3xl p-8 sm:p-14">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-charcoal">Our Guiding Values</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
            <div className="p-4">
              <div className="w-12 h-12 bg-terracotta/10 text-terracotta rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
              </div>
              <h3 className="font-heading text-xl font-semibold text-charcoal mb-2">Artisan First</h3>
              <p className="text-sm text-charcoal-light leading-relaxed">
                We believe in ethical livelihoods, equitable trade, and keeping age-old family craft traditions alive for future generations.
              </p>
            </div>
            <div className="p-4">
              <div className="w-12 h-12 bg-sage/20 text-warm-brown rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064" />
                </svg>
              </div>
              <h3 className="font-heading text-xl font-semibold text-charcoal mb-2">Earth-Conscious</h3>
              <p className="text-sm text-charcoal-light leading-relaxed">
                Clay, brass, jute, and paper: naturally biodegradable or recyclable materials packaged in plastic-free corrugated cartons.
              </p>
            </div>
            <div className="p-4">
              <div className="w-12 h-12 bg-gold/20 text-warm-brown rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                </svg>
              </div>
              <h3 className="font-heading text-xl font-semibold text-charcoal mb-2">Enduring Beauty</h3>
              <p className="text-sm text-charcoal-light leading-relaxed">
                We make heirlooms, not fast decor trends. Every design is built to age gracefully, gaining character with every passing year.
              </p>
            </div>
          </div>
        </div>

        {/* Artisans Row */}
        <div className="mt-24 sm:mt-32">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">The Hands Behind The Art</span>
            <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-charcoal mt-2">
              Meet Our Master Artisans
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {artisans.map((artisan) => (
              <div key={artisan.name} className="text-center">
                <div className="relative aspect-square rounded-2xl overflow-hidden mb-4 bg-cream-dark mx-auto max-w-xs">
                  <Image src={artisan.image} alt={artisan.name} fill className="object-cover" sizes="300px" />
                </div>
                <h3 className="font-heading text-xl font-semibold text-charcoal">{artisan.name}</h3>
                <p className="text-sm text-terracotta font-medium mt-0.5">{artisan.role}</p>
                <p className="text-xs text-charcoal-light mt-1">{artisan.location}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Contact CTA */}
        <div className="mt-24 sm:mt-32 bg-charcoal text-cream rounded-3xl p-10 sm:p-16 text-center">
          <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-white">Have a question or custom vision?</h2>
          <p className="text-cream/70 max-w-lg mx-auto mt-4 text-base">
            We are always happy to discuss your decor needs, studio visits, or press inquiries.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mt-8">
            <Link
              href="/contact"
              className="bg-terracotta hover:bg-terracotta-dark text-white px-8 py-3.5 rounded-full font-medium text-sm transition-colors"
            >
              Contact Our Studio
            </Link>
            <Link
              href="/customize"
              className="border border-cream/30 hover:border-cream text-cream px-8 py-3.5 rounded-full font-medium text-sm transition-colors"
            >
              Explore Bespoke Decor
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
