"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { Lock, ArrowRight, AlertCircle, ShieldCheck } from "lucide-react";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setError(data.error || "Invalid email or password.");
        setLoading(false);
        return;
      }

      const nextParam = searchParams.get("next");
      const safeNext =
        nextParam && nextParam.startsWith("/admin") && !nextParam.startsWith("//")
          ? nextParam
          : "/admin";

      router.replace(safeNext);
      router.refresh();
    } catch {
      setError("Unable to reach authentication service.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F4F2] flex flex-col justify-center items-center px-6 py-12">
      <div className="w-full max-w-md bg-white border border-[#E5E5E5] shadow-sm p-8 sm:p-10">
        <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-6 mb-8">
          <div>
            <p className="text-[10px] tracking-[0.28em] uppercase text-[#777777] font-medium">
              Al Shaali Marine
            </p>
            <h1 className="text-2xl font-light text-[#202020] tracking-tight mt-1">
              CMS Administration
            </h1>
          </div>
          <div className="w-10 h-10 bg-[#F4F4F2] border border-[#E5E5E5] flex items-center justify-center text-[#202020]">
            <Lock className="w-4 h-4" />
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mb-6 p-3.5 bg-[#202020] text-white text-xs flex items-center gap-2.5"
          >
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label
              htmlFor="admin-email"
              className="block text-[10px] tracking-[0.24em] uppercase text-[#777777] font-medium mb-2"
            >
              Email Address
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@alshaalimarine.com"
              className="w-full bg-white border border-[#E5E5E5] px-4 py-3 text-sm text-[#202020] focus:border-[#202020] focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="block text-[10px] tracking-[0.24em] uppercase text-[#777777] font-medium mb-2"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full bg-white border border-[#E5E5E5] px-4 py-3 text-sm text-[#202020] focus:border-[#202020] focus:outline-none transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#202020] text-white hover:bg-black disabled:opacity-60 py-3.5 px-6 text-xs tracking-[0.22em] uppercase font-medium transition-colors flex items-center justify-center gap-2"
          >
            <span>{loading ? "Authenticating..." : "Sign In to CMS"}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-[#E5E5E5] flex items-center justify-between text-[11px] text-[#777777]">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#202020]" />
            <span>Protected Portal</span>
          </span>
          <Link href="/" className="hover:text-[#202020] transition-colors underline">
            Return to Website
          </Link>
        </div>
      </div>
    </div>
  );
}
