"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X, Trash2, ArrowRight } from "lucide-react";
import { formatInr } from "@/lib/utils";

interface BagItem {
  id: string;
  productId: string;
  slug: string;
  name: string;
  primaryImage: string;
  retailPricePaise: number;
  quantity: number;
}

export function BagDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [items, setItems] = useState<BagItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [placing, setPlacing] = useState(false);
  const [country, setCountry] = useState("United Kingdom");
  const [city, setCity] = useState("London");
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setMessage(null);
    fetch("/api/cart")
      .then((r) => r.json())
      .then((d) => setItems(d.items || []))
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [open]);

  if (!open) return null;

  const subtotal = items.reduce((s, it) => s + it.retailPricePaise * it.quantity, 0);

  async function removeItem(productId: string) {
    await fetch(`/api/cart?productId=${encodeURIComponent(productId)}`, { method: "DELETE" });
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  }

  async function handleSimulatedCheckout() {
    setPlacing(true);
    setMessage(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinationCountry: country,
          shippingCity: city,
          currencyCode: country.toLowerCase() === "india" ? "INR" : "GBP",
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Unable to complete checkout.");
      } else {
        setItems([]);
        onClose();
        router.push(`/buyer/orders/${data.orderId}`);
        router.refresh();
      }
    } finally {
      setPlacing(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-forest-deep/40 backdrop-blur-[1px]">
      <div
        className="w-full max-w-md bg-ivory h-full border-l border-hairline flex flex-col"
        role="dialog"
        aria-label="Shopping Bag"
      >
        <div className="px-6 py-4 border-b border-hairline flex items-center justify-between">
          <h2 className="font-serif text-2xl text-forest">Shopping Bag</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-sm hover:bg-linen text-subdued"
            aria-label="Close shopping bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {loading ? (
            <p className="text-sm text-subdued">Loading your bag...</p>
          ) : items.length === 0 ? (
            <div className="py-12 text-center space-y-3">
              <p className="text-sm text-subdued">Your shopping bag is currently empty.</p>
              <Link
                href="/marketplace"
                onClick={onClose}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-forest underline underline-offset-4"
              >
                Explore the Collection <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.id}
                className="flex gap-3.5 pb-4 border-b border-hairline"
              >
                <img
                  src={item.primaryImage}
                  alt={item.name}
                  className="w-16 h-20 object-cover rounded-sm border border-hairline bg-linen"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/products/${item.slug}`}
                    onClick={onClose}
                    className="text-sm font-medium text-charcoal hover:text-forest line-clamp-2"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-subdued mt-1 tabular-nums">
                    Qty {item.quantity} · {formatInr(item.retailPricePaise)} each
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.productId)}
                  className="p-1.5 text-subdued hover:text-terracotta self-start"
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 border-t border-hairline bg-linen/50 space-y-4">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] text-subdued mb-1">Destination Country</label>
                <input
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-hairline rounded-sm"
                />
              </div>
              <div>
                <label className="block text-[11px] text-subdued mb-1">City</label>
                <input
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs bg-white border border-hairline rounded-sm"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <span className="text-subdued">Merchandise subtotal</span>
              <span className="font-semibold text-charcoal tabular-nums">
                {formatInr(subtotal)}
              </span>
            </div>
            <p className="text-[11px] text-subdued leading-relaxed">
              Simulated Demonstration Checkout — no real payment is processed. Shipping, GST, and destination import duties are separated on the order summary.
            </p>
            {message && <p className="text-xs text-terracotta">{message}</p>}
            <button
              type="button"
              onClick={handleSimulatedCheckout}
              disabled={placing}
              className="w-full py-2.5 px-4 rounded-sm bg-terracotta hover:bg-terracotta-dark text-white text-sm font-medium transition-colors disabled:opacity-50"
            >
              {placing ? "Placing demonstration order..." : "Place Simulated Order"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
