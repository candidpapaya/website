"use client";

import { useState, useCallback, useEffect } from "react";

const reviews = [
  { name: "Priya Sharma", text: "Absolutely love the terracotta wall plate! The craftsmanship is stunning and it looks even better in person. It's the centerpiece of my living room now.", rating: 5, verified: true },
  { name: "Rahul Mehta", text: "The geometric candle holders are perfect for our dining table. Great quality and the packaging was beautiful too. Will definitely order again.", rating: 5, verified: true },
  { name: "Ananya Singh", text: "Ordered the paper mache vase as a gift and my friend was thrilled! The floral details are so intricate. Delivery was prompt and well-packed.", rating: 4, verified: true },
  { name: "Vikram Patel", text: "The macrame plant hanger is gorgeous. I've ordered three more for different rooms. The natural cotton cord quality is excellent.", rating: 5, verified: true },
  { name: "Sneha Gupta", text: "Beautiful desk organizer! It's both functional and decorative. The textured finish is unique and adds character to my workspace.", rating: 4, verified: true },
  { name: "Arjun Nair", text: "The geometric mirror frame is a showstopper! Everyone who visits asks where I got it. Worth every rupee.", rating: 5, verified: true },
];

export default function ReviewSlider() {
  const [current, setCurrent] = useState(0);
  const avgRating = (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1);

  const next = useCallback(() => {
    setCurrent((c) => (c + 1) % reviews.length);
  }, []);

  const prev = useCallback(() => {
    setCurrent((c) => (c - 1 + reviews.length) % reviews.length);
  }, []);

  useEffect(() => {
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next]);

  // Show 3 consecutive reviews
  const review1 = reviews[current];
  const review2 = reviews[(current + 1) % reviews.length];
  const review3 = reviews[(current + 2) % reviews.length];

  return (
    <section className="py-16 sm:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-charcoal">What Our Customers Say</h2>
          <div className="flex items-center justify-center gap-2 mt-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <svg key={i} className={`w-5 h-5 ${i < Math.round(Number(avgRating)) ? "text-gold" : "text-cream-dark"}`} fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                </svg>
              ))}
            </div>
            <span className="text-charcoal-light text-sm">{avgRating} out of 5 · {reviews.length} reviews</span>
          </div>
        </div>

        <div className="relative">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1: Always visible */}
            <div className="bg-cream rounded-xl p-6 transition-all duration-300">
              <div className="flex mb-3">
                {[...Array(5)].map((_, j) => (
                  <svg key={j} className={`w-4 h-4 ${j < review1.rating ? "text-gold" : "text-cream-dark"}`} fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-sm text-charcoal-light leading-relaxed mb-4">&ldquo;{review1.text}&rdquo;</p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-terracotta/20 flex items-center justify-center">
                  <span className="text-terracotta font-semibold text-sm">{review1.name[0]}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-charcoal">{review1.name}</p>
                  {review1.verified && (
                    <p className="text-xs text-sage flex items-center gap-1">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                      Verified Purchase
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Card 2: Visible on md+ */}
            <div className="hidden md:block bg-cream rounded-xl p-6 transition-all duration-300">
              <div className="flex mb-3">
                {[...Array(5)].map((_, j) => (
                  <svg key={j} className={`w-4 h-4 ${j < review2.rating ? "text-gold" : "text-cream-dark"}`} fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-sm text-charcoal-light leading-relaxed mb-4">&ldquo;{review2.text}&rdquo;</p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-terracotta/20 flex items-center justify-center">
                  <span className="text-terracotta font-semibold text-sm">{review2.name[0]}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-charcoal">{review2.name}</p>
                  {review2.verified && (
                    <p className="text-xs text-sage flex items-center gap-1">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                      Verified Purchase
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Card 3: Visible on md+ */}
            <div className="hidden md:block bg-cream rounded-xl p-6 transition-all duration-300">
              <div className="flex mb-3">
                {[...Array(5)].map((_, j) => (
                  <svg key={j} className={`w-4 h-4 ${j < review3.rating ? "text-gold" : "text-cream-dark"}`} fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                ))}
              </div>
              <p className="text-sm text-charcoal-light leading-relaxed mb-4">&ldquo;{review3.text}&rdquo;</p>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-terracotta/20 flex items-center justify-center">
                  <span className="text-terracotta font-semibold text-sm">{review3.name[0]}</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-charcoal">{review3.name}</p>
                  {review3.verified && (
                    <p className="text-xs text-sage flex items-center gap-1">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                      Verified Purchase
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-center gap-3 mt-8">
            <button onClick={prev} aria-label="Previous reviews" className="p-2 border border-cream-dark rounded-full hover:border-terracotta transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <button onClick={next} aria-label="Next reviews" className="p-2 border border-cream-dark rounded-full hover:border-terracotta transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
