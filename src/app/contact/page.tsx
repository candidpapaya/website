"use client";

import { useState } from "react";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok) {
        setSubmitted(true);
      } else {
        setErrorMsg(data.error || "Failed to submit message. Please try again.");
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="py-12 sm:py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">Get In Touch</span>
          <h1 className="font-heading text-4xl sm:text-5xl font-semibold text-charcoal mt-2">
            Contact Our Studio
          </h1>
          <p className="text-charcoal-light mt-4 text-base sm:text-lg">
            Have an inquiry about an order, custom pieces, or wholesale partnerships? We&apos;d love to hear from you.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Details & Map info */}
          <div className="space-y-8">
            <div className="bg-white rounded-2xl p-8 border border-cream-dark">
              <h2 className="font-heading text-2xl font-semibold text-charcoal mb-6">Studio & Workshop</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-terracotta/10 text-terracotta flex items-center justify-center flex-shrink-0 mt-1">
                    📍
                  </div>
                  <div>
                    <h3 className="font-medium text-charcoal text-base">Jaipur Studio</h3>
                    <p className="text-sm text-charcoal-light mt-1">
                      Plot 42, Artisan Lane, Civil Lines, Jaipur, Rajasthan 302001
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-terracotta/10 text-terracotta flex items-center justify-center flex-shrink-0 mt-1">
                    📞
                  </div>
                  <div>
                    <h3 className="font-medium text-charcoal text-base">Phone & WhatsApp</h3>
                    <p className="text-sm text-charcoal-light mt-1">+91 98765 43210 / +91 141 2345678</p>
                    <p className="text-xs text-charcoal-light mt-0.5">Mon–Sat: 10:00 AM – 7:00 PM IST</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-full bg-terracotta/10 text-terracotta flex items-center justify-center flex-shrink-0 mt-1">
                    ✉️
                  </div>
                  <div>
                    <h3 className="font-medium text-charcoal text-base">Email</h3>
                    <p className="text-sm text-charcoal-light mt-1">General: hello@artisanahome.com</p>
                    <p className="text-sm text-charcoal-light mt-0.5">Orders: orders@artisanahome.com</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-cream-dark/50 rounded-2xl p-8 border border-cream-dark">
              <h3 className="font-heading text-xl font-semibold text-charcoal mb-3">Wholesale & Hospitality</h3>
              <p className="text-sm text-charcoal-light leading-relaxed">
                We supply boutique hotels, architects, and interior designers with curated decor collections at trade pricing. Drop us an inquiry with your project specifics.
              </p>
            </div>
          </div>

          {/* Form */}
          <div className="bg-white rounded-2xl p-8 sm:p-10 border border-cream-dark shadow-sm">
            {submitted ? (
              <div className="text-center py-12">
                <div className="w-14 h-14 bg-sage/20 text-terracotta rounded-full flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <h3 className="font-heading text-2xl font-semibold text-charcoal mb-2">Message Sent!</h3>
                <p className="text-sm text-charcoal-light max-w-sm mx-auto mb-6">
                  Thank you for reaching out. We have saved your message to our database and typically respond within 24 hours.
                </p>
                <button
                  onClick={() => {
                    setSubmitted(false);
                    setFormData({ name: "", email: "", subject: "", message: "" });
                  }}
                  className="bg-charcoal text-cream px-6 py-2.5 rounded-full text-sm font-medium hover:bg-charcoal-light transition-colors"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Ananya Sen"
                    className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">Email Address</label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="ananya@example.com"
                    className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">Subject</label>
                  <input
                    type="text"
                    required
                    value={formData.subject}
                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                    placeholder="Order query, custom size, or feedback"
                    className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-charcoal mb-2">Message</label>
                  <textarea
                    rows={5}
                    required
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="How can we assist you today?"
                    className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta"
                  />
                </div>

                {errorMsg && <p className="text-xs text-red-500">{errorMsg}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-terracotta hover:bg-terracotta-dark text-white py-3.5 rounded-full font-medium text-sm transition-colors shadow-sm disabled:opacity-50"
                >
                  {loading ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
