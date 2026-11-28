"use client";

import { useState, Suspense } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/account";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await signIn("credentials", {
        redirect: false,
        email,
        password,
        callbackUrl,
      });

      if (res?.error) {
        setErrorMsg(res.error || "Invalid email or password");
      } else {
        router.push(callbackUrl);
        router.refresh();
      }
    } catch {
      setErrorMsg("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl p-8 sm:p-10 border border-cream-dark shadow-sm">
      <div className="text-center mb-8">
        <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">Welcome Back</span>
        <h1 className="font-heading text-3xl font-semibold text-charcoal mt-1">Sign In</h1>
        <p className="text-sm text-charcoal-light mt-2">
          Access your saved orders, wishlist, and bespoke requests
        </p>
      </div>

      {errorMsg && (
        <div className="mb-6 p-3 bg-red-50 border border-red-200 text-red-600 rounded-xl text-xs">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-medium text-charcoal mb-1.5">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@example.com"
            className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta transition-colors"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-medium text-charcoal">Password</label>
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-terracotta transition-colors"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-charcoal text-cream hover:bg-charcoal-light py-3.5 rounded-full font-medium text-sm transition-colors shadow-sm disabled:opacity-50"
        >
          {loading ? "Signing in..." : "Sign In"}
        </button>
      </form>

      <div className="mt-8 text-center border-t border-cream-dark pt-6">
        <p className="text-sm text-charcoal-light">
          Don&apos;t have an account?{" "}
          <Link href="/signup" className="text-terracotta font-medium hover:underline">
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="py-16 sm:py-24">
      <div className="max-w-md mx-auto px-4 sm:px-6">
        <Suspense fallback={<div className="text-center p-8 text-charcoal-light">Loading sign in...</div>}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
