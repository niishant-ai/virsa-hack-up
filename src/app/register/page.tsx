"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"BUYER" | "ARTISAN">("BUYER");
  const [organizationName, setOrganizationName] = useState("");
  const [country, setCountry] = useState("India");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role, organizationName, country }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
      } else {
        router.push(data.redirectPath || "/buyer");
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
          <p className="text-xs tracking-[0.12em] text-brass font-medium">JOIN VIRSA</p>
          <h1 className="font-editorial text-4xl text-[#2b251f]">Create an account</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {(["BUYER", "ARTISAN"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`py-2 px-3 rounded-sm border text-xs font-medium ${
                  role === r
                    ? "bg-forest text-ivory border-forest"
                    : "bg-ivory text-charcoal border-hairline"
                }`}
              >
                {r === "BUYER" ? "Buyer / Boutique" : "Artisan / Workshop"}
              </button>
            ))}
          </div>

          <div>
            <label className="block text-xs font-medium text-subdued mb-1">Full Name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-subdued mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-subdued mb-1">
              Password (min 8 characters)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-subdued mb-1">
                Boutique / Workshop
              </label>
              <input
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-subdued mb-1">Country</label>
              <input
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2 rounded-sm border border-hairline bg-ivory text-sm"
              />
            </div>
          </div>

          {error && <p className="text-xs text-terracotta">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 rounded-sm bg-terracotta hover:bg-terracotta-dark text-white text-sm font-medium disabled:opacity-50"
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p className="text-xs text-subdued text-center">
          Already registered?{" "}
          <Link href="/login" className="text-forest underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
