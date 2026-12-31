"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ShoppingBag, Hammer, Network, ShieldCheck, ArrowRight, Info } from "lucide-react";

const DEMO_CARDS = [
  {
    roleKey: "buyer" as const,
    title: "International Buyer",
    persona: "Eleanor Vance · Mayfair Atelier, London",
    icon: ShoppingBag,
    highlights: [
      "Browse Lucknow Chikankari & 7 UP craft districts",
      "Submit a 60-kurta wholesale request & inspect capacity split",
      "Track distributed 60-piece production progress & export invoice",
    ],
  },
  {
    roleKey: "artisan" as const,
    title: "Master Artisan (हिन्दी / EN)",
    persona: "Shabana Begum · Nazaakat Chikankari Collective, Chowk, Lucknow",
    icon: Hammer,
    highlights: [
      "Mobile-first Hindi workspace with large readable actions",
      "Accept or counteroffer wholesale allocations & update stage",
      "Draft bilingual listings from a short Hindi note via Gemini assistant",
    ],
  },
  {
    roleKey: "cooperative" as const,
    title: "Cooperative Manager",
    persona: "Rafiq Ahmad · Awadh Artisans Cooperative Society",
    icon: Network,
    highlights: [
      "Review deterministic multi-workshop wholesale allocations",
      "Monitor weekly cluster capacity and prevent double booking",
      "Track aggregate progress across 4 Lucknow workshops",
    ],
  },
  {
    roleKey: "reviewer" as const,
    title: "Verification Reviewer",
    persona: "Dr. Meera Verma · Craft Provenance Desk",
    icon: ShieldCheck,
    highlights: [
      "Inspect pending Craft Passport evidence submissions",
      "Approve trust-tier upgrades or revoke compromised QR tags",
      "Review suspicious QR scan reports",
    ],
  },
];

export default function DemoPage() {
  const router = useRouter();
  const [busyRole, setBusyRole] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function enterRole(roleKey: "buyer" | "artisan" | "cooperative" | "reviewer") {
    setBusyRole(roleKey);
    setError(null);
    try {
      const res = await fetch("/api/auth/demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roleKey }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to activate demo role.");
      } else {
        router.push(data.redirectPath);
        router.refresh();
      }
    } finally {
      setBusyRole(null);
    }
  }

  return (
    <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14 space-y-10">
      <div className="max-w-3xl space-y-3">
        <p className="text-xs tracking-[0.14em] text-brass font-medium">
          HACK UTTAR PRADESH 2026 · JUDGE DEMONSTRATION PORTAL
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#2b251f]">
          Explore VIRSA across four isolated roles
        </h1>
        <p className="text-sm text-charcoal/80 leading-relaxed">
          Switch instantly between Buyer, Artisan, Cooperative Manager, and Verification Reviewer without registering. All demo accounts are restricted exclusively to the clearly labelled sample dataset and never expose real administrative privileges.
        </p>
        <Link href="/submission/index.html" className="inline-block text-forest underline underline-offset-4">
          Watch the 2:40 demo or open the proposal and pitch deck
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-sm bg-terracotta/10 border border-terracotta/30 text-sm text-terracotta-dark">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {DEMO_CARDS.map((card) => {
          const Icon = card.icon;
          const isBusy = busyRole === card.roleKey;
          return (
            <div
              key={card.roleKey}
              className="bg-white rounded-md border border-hairline p-6 sm:p-7 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center gap-2.5 text-forest">
                  <Icon className="w-5 h-5 text-brass" />
                  <h2 className="font-editorial text-3xl">{card.title}</h2>
                </div>
                <p className="text-xs font-medium text-subdued">{card.persona}</p>
                <ul className="space-y-1.5 text-sm text-charcoal/80 pt-1">
                  {card.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <span className="text-brass mt-1">·</span>
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => enterRole(card.roleKey)}
                disabled={busyRole !== null}
                className="w-full py-2.5 px-4 rounded-sm bg-forest hover:bg-forest-deep text-ivory text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                {isBusy ? "Switching role..." : `Enter as ${card.title}`}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      <div className="p-5 rounded-md bg-linen/70 border border-hairline flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-charcoal/80">
        <div className="flex items-start gap-2.5">
          <Info className="w-4 h-4 text-forest shrink-0 mt-0.5" />
          <p>
            Following the 150-second demonstration flow? Start at{" "}
            <Link href="/marketplace?district=lucknow" className="underline text-forest font-medium">
              Lucknow Marketplace
            </Link>{" "}
            → inspect{" "}
            <Link href="/passport/LKO-CHK-2026-0042" className="underline text-forest font-medium">
              Craft Passport LKO-CHK-2026-0042
            </Link>{" "}
            → run a 60-kurta order on{" "}
            <Link href="/wholesale" className="underline text-forest font-medium">
              Wholesale
            </Link>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
