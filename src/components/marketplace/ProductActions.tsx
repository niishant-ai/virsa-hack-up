"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, Heart, Layers, Check } from "lucide-react";

export function ProductActions({
  productId,
  wholesaleHref,
}: {
  productId: string;
  productSlug: string;
  wholesaleHref: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState<"bag" | "buy" | "wish" | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function addToBag() {
    setBusy("bag");
    setFeedback(null);
    try {
      const res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, quantity: 1 }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Sign in to add to your bag.");
      } else {
        setFeedback("Added to your shopping bag.");
        router.refresh();
      }
    } finally {
      setBusy(null);
    }
  }

  async function buyNow() {
    setBusy("buy");
    setFeedback(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          quantity: 1,
          destinationCountry: "United Kingdom",
          shippingCity: "London",
          currencyCode: "GBP",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Please sign in or switch to Demo Buyer to place an order.");
      } else {
        router.push(`/buyer/orders/${data.orderId}`);
        router.refresh();
      }
    } finally {
      setBusy(null);
    }
  }

  async function toggleWishlist() {
    setBusy("wish");
    setFeedback(null);
    try {
      const res = await fetch("/api/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFeedback(data.error || "Sign in to save items.");
      } else {
        setSaved(Boolean(data.saved));
        setFeedback(data.saved ? "Saved to your buyer shortlist." : "Removed from saved items.");
      }
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={buyNow}
          disabled={busy !== null}
          className="py-3 px-5 rounded-full bg-terracotta hover:bg-terracotta-dark text-white text-sm font-medium transition-colors disabled:opacity-50"
        >
          {busy === "buy" ? "Creating demo order..." : "Buy Now (Demo Checkout)"}
        </button>

        <button
          type="button"
          onClick={addToBag}
          disabled={busy !== null}
          className="py-3 px-5 rounded-full border border-forest bg-forest hover:bg-forest-deep text-ivory text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
        >
          <ShoppingBag className="w-4 h-4" />
          {busy === "bag" ? "Adding..." : "Add to Bag"}
        </button>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href={wholesaleHref}
          className="flex-1 py-2.5 px-4 rounded-full border border-forest/30 bg-white hover:bg-linen text-forest text-xs font-medium inline-flex items-center justify-center gap-2 transition-colors"
        >
          <Layers className="w-3.5 h-3.5" />
          Request Wholesale Quote
        </Link>
        <button
          type="button"
          onClick={toggleWishlist}
          disabled={busy !== null}
          className="py-2.5 px-4 rounded-full border border-hairline bg-white hover:bg-linen text-charcoal text-xs font-medium inline-flex items-center justify-center gap-1.5"
        >
          <Heart className={`w-3.5 h-3.5 ${saved ? "fill-terracotta text-terracotta" : ""}`} />
          {saved ? "Saved" : "Save"}
        </button>
      </div>

      {feedback && (
        <p className="text-xs text-forest flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5 shrink-0" />
          {feedback}
        </p>
      )}
    </div>
  );
}
