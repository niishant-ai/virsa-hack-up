"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

export function EditProductClient({
  product,
  locale,
}: {
  product: {
    id: string;
    name: string;
    nameHi: string;
    retailPriceInr: number;
    wholesalePriceInr: number;
    stockQuantity: number;
    productionLeadDays: number;
  };
  locale: "en" | "hi";
}) {
  const router = useRouter();
  const [retailPriceInr, setRetailPriceInr] = useState(product.retailPriceInr);
  const [wholesalePriceInr, setWholesalePriceInr] = useState(product.wholesalePriceInr);
  const [stockQuantity, setStockQuantity] = useState(product.stockQuantity);
  const [productionLeadDays, setProductionLeadDays] = useState(product.productionLeadDays);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          retailPriceInr: Number(retailPriceInr),
          wholesalePriceInr: Number(wholesalePriceInr),
          stockQuantity: Number(stockQuantity),
          productionLeadDays: Number(productionLeadDays),
        }),
      });
      const data = await res.json();
      if (!res.ok) setMsg(data.error || "Update failed.");
      else {
        setMsg(locale === "hi" ? "जानकारी सहेज ली गई।" : "Product updated.");
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="bg-white rounded-md border border-hairline p-6 space-y-4">
      <p className="font-medium text-forest">{locale === "hi" ? product.nameHi : product.name}</p>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs text-subdued mb-1">Retail Price (₹)</label>
          <input
            type="number"
            value={retailPriceInr}
            onChange={(e) => setRetailPriceInr(Number(e.target.value))}
            className="w-full px-3 py-2.5 rounded-sm border border-hairline bg-ivory text-sm tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs text-subdued mb-1">Wholesale Price (₹)</label>
          <input
            type="number"
            value={wholesalePriceInr}
            onChange={(e) => setWholesalePriceInr(Number(e.target.value))}
            className="w-full px-3 py-2.5 rounded-sm border border-hairline bg-ivory text-sm tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs text-subdued mb-1">Stock Quantity</label>
          <input
            type="number"
            value={stockQuantity}
            onChange={(e) => setStockQuantity(Number(e.target.value))}
            className="w-full px-3 py-2.5 rounded-sm border border-hairline bg-ivory text-sm tabular-nums"
          />
        </div>
        <div>
          <label className="block text-xs text-subdued mb-1">Lead Time (Days)</label>
          <input
            type="number"
            value={productionLeadDays}
            onChange={(e) => setProductionLeadDays(Number(e.target.value))}
            className="w-full px-3 py-2.5 rounded-sm border border-hairline bg-ivory text-sm tabular-nums"
          />
        </div>
      </div>
      {msg && <p className="text-xs text-forest">{msg}</p>}
      <button
        type="submit"
        disabled={saving}
        className="px-5 py-2.5 rounded-sm bg-forest text-ivory text-sm font-medium disabled:opacity-50"
      >
        {saving ? "Saving..." : locale === "hi" ? "कीमत तय करें" : "Save Changes"}
      </button>
    </form>
  );
}
