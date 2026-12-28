"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Plus, Check, Loader2 } from "lucide-react";
import { ProductImageSlideshow } from "@/components/ui/ProductImageSlideshow";

export interface VirsaCardProduct {
  id: string;
  slug: string;
  name: string;
  nameHi?: string;
  primaryImage: string;
  extraImages?: string[];
  districtName: string;
  workshopName: string;
  retailPricePaise: number;
  wholesalePricePaise?: number;
  evidenceStatus?: string;
  wholesaleAvailable?: boolean;
}

interface VirsaProductCardProps {
  product: VirsaCardProduct;
  locale?: "en" | "hi";
  intervalOffsetMs?: number;
}

function shortTrustLabel(status?: string): string | null {
  switch (status) {
    case "INDEPENDENTLY_VERIFIED":
      return "Verified";
    case "COOPERATIVE_REVIEWED":
      return "Co-op Checked";
    case "SELF_DECLARED":
      return "Self-Declared";
    default:
      return null;
  }
}

export function VirsaProductCard({
  product,
  locale = "en",
  intervalOffsetMs = 0,
}: VirsaProductCardProps) {
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const retailInr = Math.round(product.retailPricePaise / 100);
  const wholesaleInr = product.wholesalePricePaise
    ? Math.round(product.wholesalePricePaise / 100)
    : null;
  const trustLabel = shortTrustLabel(product.evidenceStatus);

  async function handleQuickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    if (adding) return;
    setAdding(true);
    try {
      let res = await fetch("/api/cart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, quantity: 1 }),
      });
      // If visitor isn't signed in yet, activate demo buyer session transparently then add
      if (res.status === 401) {
        await fetch("/api/auth/demo", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ roleKey: "buyer" }),
        });
        res = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id, quantity: 1 }),
        });
      }
      if (res.ok) {
        setAdded(true);
        setTimeout(() => setAdded(false), 1800);
      }
    } finally {
      setAdding(false);
    }
  }

  return (
    <article className="group bg-[#fffdf6] rounded-[20px] sm:rounded-[24px] p-2 sm:p-2.5 border border-[#ddcfa9]/80 shadow-[0_2px_12px_rgba(43,37,31,0.04)] hover:shadow-[0_14px_34px_rgba(43,37,31,0.1)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between">
      <div>
        <Link href={`/products/${product.slug}`} className="block relative">
          <ProductImageSlideshow
            primaryImage={product.primaryImage}
            extraImages={product.extraImages}
            alt={product.name}
            intervalMs={3500 + (intervalOffsetMs % 4) * 450}
            aspectClass="aspect-square"
            roundedClass="rounded-[14px] sm:rounded-[18px]"
            showDots
          />
          {trustLabel && (
            <span className="absolute top-2 left-2 z-30 px-2 py-0.5 rounded-full bg-[#fffdf6]/90 backdrop-blur-sm border border-[#ddcfa9]/80 text-[10px] font-semibold text-[#2b251f] shadow-xs">
              {trustLabel}
            </span>
          )}
        </Link>

        <div className="px-1 pt-2.5 space-y-0.5">
          <p className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8a6532] truncate">
            {product.districtName}
          </p>
          <Link href={`/products/${product.slug}`}>
            <h3 className="virsa-disp text-[13.5px] sm:text-[16px] leading-snug text-[#2b251f] group-hover:text-[#14594a] transition-colors line-clamp-2 min-h-[2.4em]">
              {locale === "hi" && product.nameHi ? product.nameHi : product.name}
            </h3>
          </Link>
          <p className="text-[11px] sm:text-xs text-[#6a6055] truncate">
            {product.workshopName}
          </p>
        </div>
      </div>

      <div className="px-1 pt-2.5 mt-2 border-t border-[#ddcfa9]/50 flex items-center justify-between gap-1.5">
        <div className="min-w-0">
          <p className="text-[13.5px] sm:text-[15px] font-bold text-[#2b251f] tabular-nums leading-tight">
            ₹{retailInr.toLocaleString("en-IN")}
          </p>
          {wholesaleInr && product.wholesaleAvailable !== false && (
            <p className="text-[10px] text-[#6a6055] tabular-nums truncate">
              Bulk ₹{wholesaleInr.toLocaleString("en-IN")}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={adding}
          aria-label={`Add ${product.name} to bag`}
          className={`inline-flex items-center justify-center gap-1 h-8 px-2.5 sm:px-3 rounded-full text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-colors shrink-0 ${
            added
              ? "bg-[#eaa92f] text-[#2b251f]"
              : "bg-[#14594a] text-[#fffdf6] hover:bg-[#2b251f]"
          }`}
        >
          {adding ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : added ? (
            <>
              <Check className="w-3.5 h-3.5" />
              <span>Added</span>
            </>
          ) : (
            <>
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </>
          )}
        </button>
      </div>
    </article>
  );
}
