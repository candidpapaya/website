"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setErrorMsg(data.error || "Failed to create account");
        setLoading(false);
        return;
      }

      // Automatically sign in upon registration
      const signInRes = await signIn("credentials", {
        redirect: false,
        email,
        password,
      });

      if (signInRes?.ok) {
        router.push("/account");
        router.refresh();
      } else {
        router.push("/login?message=Account+created+successfully");
      }
    } catch {
      setErrorMsg("An unexpected error occurred. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="py-16 sm:py-24">
      <div className="max-w-md mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-2xl p-8 sm:p-10 border border-cream-dark shadow-sm">
          <div className="text-center mb-8">
            <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">Join Artisana</span>
            <h1 className="font-heading text-3xl font-semibold text-charcoal mt-1">Create Account</h1>
            <p className="text-sm text-charcoal-light mt-2">
              Save your favourite decor, track orders, and request custom creations
            </p>
          </div>

          {errorMsg && (
            <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-charcoal mb-1.5">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Radhika Sharma"
                className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal mb-1.5">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="radhika@example.com"
                className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-charcoal mb-1.5">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta transition-colors"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-terracotta hover:bg-terracotta-dark text-white py-3.5 rounded-full font-medium text-sm transition-colors shadow-sm disabled:opacity-50"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <div className="mt-8 text-center border-t border-cream-dark pt-6">
            <p className="text-sm text-charcoal-light">
              Already have an account?{" "}
              <Link href="/login" className="text-terracotta font-medium hover:underline">
                Sign In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
