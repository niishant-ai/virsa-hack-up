"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
      } else {
        router.push(data.redirectPath || "/");
        router.refresh();
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-md border border-hairline p-7 sm:p-8 space-y-6">
        <div className="space-y-1">
          <p className="text-xs tracking-[0.12em] text-brass font-medium">VIRSA ACCOUNT</p>
          <h1 className="font-editorial text-4xl text-[#2b251f]">Sign in</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-subdued mb-1">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2.5 rounded-sm border border-hairline bg-ivory text-sm"
              placeholder="buyer@mayfair-atelier.example"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-medium text-subdued mb-1">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2.5 rounded-sm border border-hairline bg-ivory text-sm"
            />
          </div>

          {error && <p className="text-xs text-terracotta">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-sm bg-forest hover:bg-forest-deep text-ivory text-sm font-medium disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="pt-4 border-t border-hairline flex items-center justify-between text-xs text-subdued">
          <Link href="/register" className="text-forest underline underline-offset-4">
            Create an account
          </Link>
          <Link href="/demo" className="text-terracotta font-medium hover:underline">
            Use Demo Roles →
          </Link>
        </div>
      </div>
    </div>
  );
}
