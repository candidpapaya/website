"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";

const slides = [
  {
    image: "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=1600&q=80",
    heading: "Handcrafted for\nYour Home",
    subtext: "Discover unique decor pieces made by skilled artisans, one at a time.",
    link: "/new-arrivals",
  },
  {
    image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1600&q=80",
    heading: "The Geometry\nCollection",
    subtext: "Clean lines, bold shapes. Modern art meets traditional craft.",
    link: "/collections/geometry",
  },
  {
    image: "https://images.unsplash.com/photo-1615529328331-f8917597711f?w=1600&q=80",
    heading: "Paper Mache\nReimagined",
    subtext: "Ancient Kashmiri art form brought to life for contemporary spaces.",
    link: "/collections/paper-mache",
  },
];

export default function HeroSlider() {
  const [current, setCurrent] = useState(0);

  const next = useCallback(() => setCurrent((c) => (c + 1) % slides.length), []);
  const prev = useCallback(() => setCurrent((c) => (c - 1 + slides.length) % slides.length), []);

  useEffect(() => {
    const timer = setInterval(next, 5000);
    return () => clearInterval(timer);
  }, [next]);

  return (
    <section className="relative w-full h-[70vh] sm:h-[80vh] lg:h-[90vh] overflow-hidden">
      {slides.map((slide, i) => (
        <div
          key={i}
          className={`absolute inset-0 transition-opacity duration-1000 ${i === current ? "opacity-100" : "opacity-0"}`}
        >
          <Image
            src={slide.image}
            alt={slide.heading.replace("\n", " ")}
            fill
            className="object-cover"
            sizes="100vw"
            priority={i === 0}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent" />
          <div className="absolute inset-0 flex items-center">
            <div className="max-w-7xl mx-auto px-12 sm:px-16 lg:px-20 w-full">
              <h2 className="font-heading text-3xl sm:text-5xl lg:text-7xl font-bold text-white leading-tight whitespace-pre-line max-w-xl">
                {slide.heading}
              </h2>
              <p className="text-white/85 text-sm sm:text-lg lg:text-xl mt-3 sm:mt-4 max-w-md leading-relaxed">
                {slide.subtext}
              </p>
              <Link
                href={slide.link}
                className="inline-block mt-6 sm:mt-8 bg-terracotta hover:bg-terracotta-dark text-white px-6 sm:px-8 py-3 sm:py-3.5 rounded-full font-medium text-xs sm:text-sm tracking-wide transition-colors"
              >
                Shop Now
              </Link>
            </div>
          </div>
        </div>
      ))}

      {/* Arrows */}
      <button
        onClick={prev}
        aria-label="Previous slide"
        className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-2 sm:p-3 rounded-full transition-colors z-20 backdrop-blur-sm"
      >
        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
        </svg>
      </button>
      <button
        onClick={next}
        aria-label="Next slide"
        className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 bg-black/30 hover:bg-black/50 text-white p-2 sm:p-3 rounded-full transition-colors z-20 backdrop-blur-sm"
      >
        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </button>

      {/* Dots */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2.5 z-20">
        {slides.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            aria-label={`Go to slide ${i + 1}`}
            className={`h-2.5 rounded-full transition-all ${i === current ? "bg-white w-8" : "bg-white/50 w-2.5 hover:bg-white/70"}`}
          />
        ))}
      </div>
    </section>
  );
}
