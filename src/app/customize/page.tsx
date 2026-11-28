"use client";

import { useState } from "react";

export default function CustomizePage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    productType: "Wall Art Work",
    preferredCollection: "Geometry",
    size: "",
    colorPreference: "",
    message: "",
  });
  const [file, setFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("phone", formData.phone);
      data.append("email", formData.email);
      data.append("productType", formData.productType);
      data.append("preferredCollection", formData.preferredCollection);
      data.append("size", formData.size);
      data.append("colorPreference", formData.colorPreference);
      data.append("message", formData.message);
      if (file) {
        data.append("file", file);
      }

      const res = await fetch("/api/customize", {
        method: "POST",
        body: data,
      });

      const json = await res.json();
      if (res.ok) {
        setSubmitted(true);
      } else {
        setErrorMsg(json.error || "Failed to submit request. Please try again.");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-12 sm:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16">
          <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">Bespoke Creations</span>
          <h1 className="font-heading text-4xl sm:text-5xl font-semibold text-charcoal mt-2">
            Customize Your Piece
          </h1>
          <p className="text-charcoal-light mt-4 text-base sm:text-lg leading-relaxed">
            Every home has its own personality, and sometimes standard sizes or colors just won&apos;t do. 
            Collaborate directly with our master artisans to craft a one-of-a-kind handmade decor item tailored to your exact aesthetic and dimensions.
          </p>
        </div>

        {submitted ? (
          <div className="bg-white rounded-2xl p-8 sm:p-12 text-center border border-cream-dark shadow-sm">
            <div className="w-16 h-16 bg-sage/20 text-terracotta rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="font-heading text-3xl font-semibold text-charcoal mb-3">Custom Request Received!</h2>
            <p className="text-charcoal-light max-w-lg mx-auto mb-6">
              Thank you, <span className="font-medium text-charcoal">{formData.name}</span>. Your inquiry has been logged in our system. Our lead artisan and design consultant will review your specifications and get in touch within 24–48 hours via WhatsApp or email.
            </p>
            <button
              onClick={() => {
                setSubmitted(false);
                setFormData({
                  name: "",
                  phone: "",
                  email: "",
                  productType: "Wall Art Work",
                  preferredCollection: "Geometry",
                  size: "",
                  colorPreference: "",
                  message: "",
                });
                setFile(null);
              }}
              className="bg-charcoal text-cream px-8 py-3 rounded-full text-sm font-medium hover:bg-charcoal-light transition-colors"
            >
              Submit Another Inquiry
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-2xl p-6 sm:p-10 border border-cream-dark shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">
                    Your Name <span className="text-terracotta">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Radhika Sharma"
                    className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">
                    Phone / WhatsApp <span className="text-terracotta">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 98765 43210"
                    className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-charcoal mb-2">
                  Email Address <span className="text-terracotta">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="radhika@example.com"
                  className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">
                    Product Category <span className="text-terracotta">*</span>
                  </label>
                  <select
                    value={formData.productType}
                    onChange={(e) => setFormData({ ...formData, productType: e.target.value })}
                    className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta transition-colors"
                  >
                    <option value="Wall Art Work">Wall Art Work</option>
                    <option value="Dining Table Decor">Dining Table Decor</option>
                    <option value="Shelves Decor">Shelves Decor</option>
                    <option value="Candle / Candle Holder">Candle / Candle Holder</option>
                    <option value="Desk Accessories">Desk Accessories</option>
                    <option value="Plant Holders">Plant Holders</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">
                    Preferred Collection Style <span className="text-terracotta">*</span>
                  </label>
                  <select
                    value={formData.preferredCollection}
                    onChange={(e) => setFormData({ ...formData, preferredCollection: e.target.value })}
                    className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta transition-colors"
                  >
                    <option value="Geometry">Geometry (Clean lines, architectural)</option>
                    <option value="Paper Mache">Paper Mache (Kashmiri floral & motifs)</option>
                    <option value="Textured Layers">Textured Layers (Clay, glazes, earthy ridges)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">
                    Desired Dimensions / Size
                  </label>
                  <input
                    type="text"
                    value={formData.size}
                    onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                    placeholder="e.g. 24x36 inches or Height 12 inch"
                    className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">
                    Color Palette / Finish
                  </label>
                  <input
                    type="text"
                    value={formData.colorPreference}
                    onChange={(e) => setFormData({ ...formData, colorPreference: e.target.value })}
                    placeholder="e.g. Warm Terracotta, Matte Charcoal, Raw Sand"
                    className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-charcoal mb-2">
                  Special Instructions / Design Notes
                </label>
                <textarea
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Tell us about the space where this piece will live, any specific inspirations or reference details..."
                  className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta transition-colors"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-charcoal mb-2">
                  Reference Image or Room Photo (Optional)
                </label>
                <div className="border-2 border-dashed border-cream-dark hover:border-terracotta rounded-xl p-6 text-center transition-colors cursor-pointer relative">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => {
                      if (e.target.files?.[0]) {
                        setFile(e.target.files[0]);
                      }
                    }}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                  <div className="flex flex-col items-center">
                    <svg className="w-8 h-8 text-warm-brown mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="text-sm text-charcoal font-medium">
                      {file ? `Selected: ${file.name}` : "Click to upload an inspiration image or photo of your space"}
                    </p>
                    <p className="text-xs text-charcoal-light mt-1">PNG, JPG, WEBP up to 10MB</p>
                  </div>
                </div>
              </div>

              {errorMsg && <p className="text-xs text-red-500">{errorMsg}</p>}

              <div className="pt-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full sm:w-auto px-10 py-4 bg-terracotta hover:bg-terracotta-dark text-white rounded-full font-medium text-sm transition-colors shadow-sm disabled:opacity-50"
                >
                  {loading ? "Submitting Request..." : "Submit Custom Order Inquiry"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
