"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { formatInr } from "@/lib/utils";

export interface MarketplaceProductItem {
  id: string;
  slug: string;
  name: string;
  nameHi: string;
  materials: string;
  retailPricePaise: number;
  wholesalePricePaise: number;
  minimumOrderQty: number;
  wholesaleAvailable: boolean;
  productionLeadDays: number;
  stockQuantity: number;
  evidenceStatus: string;
  primaryImage: string;
  tags: string;
  districtSlug: string;
  districtName: string;
  craftSlug: string;
  craftName: string;
  workshopName: string;
  artisanName: string;
}

export function MarketplaceClient({
  initialItems,
  districts,
  crafts,
  locale,
}: {
  initialItems: MarketplaceProductItem[];
  districts: Array<{ slug: string; name: string }>;
  crafts: Array<{ slug: string; name: string }>;
  locale: "en" | "hi";
}) {
  const router = useRouter();
  const sp = useSearchParams();

  const [q, setQ] = useState(sp.get("q") || "");
  const [district, setDistrict] = useState(sp.get("district") || "");
  const [craft, setCraft] = useState(sp.get("craft") || "");
  const [material, setMaterial] = useState(sp.get("material") || "");
  const [maxPrice, setMaxPrice] = useState(sp.get("maxPrice") || "");
  const [maxLead, setMaxLead] = useState(sp.get("maxLead") || "");
  const [wholesaleOnly, setWholesaleOnly] = useState(sp.get("wholesale") === "true");
  const [sort, setSort] = useState(sp.get("sort") || "featured");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(12);

  function syncUrl(next: Record<string, string>) {
    const params = new URLSearchParams();
    Object.entries(next).forEach(([k, v]) => {
      if (v) params.set(k, v);
    });
    const qs = params.toString();
    router.replace(qs ? `/marketplace?${qs}` : "/marketplace", { scroll: false });
  }

  function updateFilter(patch: Partial<Record<string, string | boolean>>) {
    const state = {
      q: (patch.q !== undefined ? String(patch.q) : q),
      district: (patch.district !== undefined ? String(patch.district) : district),
      craft: (patch.craft !== undefined ? String(patch.craft) : craft),
      material: (patch.material !== undefined ? String(patch.material) : material),
      maxPrice: (patch.maxPrice !== undefined ? String(patch.maxPrice) : maxPrice),
      maxLead: (patch.maxLead !== undefined ? String(patch.maxLead) : maxLead),
      wholesale: (patch.wholesale !== undefined ? (patch.wholesale ? "true" : "") : wholesaleOnly ? "true" : ""),
      sort: (patch.sort !== undefined ? String(patch.sort) : sort),
    };
    if (patch.q !== undefined) setQ(String(patch.q));
    if (patch.district !== undefined) setDistrict(String(patch.district));
    if (patch.craft !== undefined) setCraft(String(patch.craft));
    if (patch.material !== undefined) setMaterial(String(patch.material));
    if (patch.maxPrice !== undefined) setMaxPrice(String(patch.maxPrice));
    if (patch.maxLead !== undefined) setMaxLead(String(patch.maxLead));
    if (patch.wholesale !== undefined) setWholesaleOnly(Boolean(patch.wholesale));
    if (patch.sort !== undefined) setSort(String(patch.sort));
    syncUrl(state);
  }

  function clearFilters() {
    setQ("");
    setDistrict("");
    setCraft("");
    setMaterial("");
    setMaxPrice("");
    setMaxLead("");
    setWholesaleOnly(false);
    setSort("featured");
    router.replace("/marketplace", { scroll: false });
  }

  const filtered = useMemo(() => {
    const query = q.trim().toLowerCase();
    const mat = material.trim().toLowerCase();
    const maxP = Number(maxPrice || 0);
    const maxL = Number(maxLead || 0);

    let list = initialItems.filter((it) => {
      if (district && it.districtSlug !== district) return false;
      if (craft && it.craftSlug !== craft) return false;
      if (wholesaleOnly && !it.wholesaleAvailable) return false;
      if (mat && !it.materials.toLowerCase().includes(mat)) return false;
      if (maxP > 0 && it.retailPricePaise > maxP * 100) return false;
      if (maxL > 0 && it.productionLeadDays > maxL) return false;
      if (query) {
        const hay = `${it.name} ${it.nameHi} ${it.districtName} ${it.craftName} ${it.materials} ${it.workshopName} ${it.tags}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    if (sort === "price_asc") list = [...list].sort((a, b) => a.retailPricePaise - b.retailPricePaise);
    if (sort === "price_desc") list = [...list].sort((a, b) => b.retailPricePaise - a.retailPricePaise);
    if (sort === "lead_asc") list = [...list].sort((a, b) => a.productionLeadDays - b.productionLeadDays);
    return list;
  }, [initialItems, q, district, craft, material, maxPrice, maxLead, wholesaleOnly, sort]);

  const displayed = filtered.slice(0, visibleCount);

  const FilterControls = (
    <div className="space-y-5 text-sm">
      <div>
        <label className="block text-xs font-medium text-subdued mb-1.5">District</label>
        <select
          value={district}
          onChange={(e) => updateFilter({ district: e.target.value })}
          className="w-full px-3 py-2 rounded-sm border border-hairline bg-white text-sm"
        >
          <option value="">All 8 UP Districts</option>
          {districts.map((d) => (
            <option key={d.slug} value={d.slug}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-subdued mb-1.5">Craft</label>
        <select
          value={craft}
          onChange={(e) => updateFilter({ craft: e.target.value })}
          className="w-full px-3 py-2 rounded-sm border border-hairline bg-white text-sm"
        >
          <option value="">All Craft Categories</option>
          {crafts.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-subdued mb-1.5">Material</label>
        <select
          value={material}
          onChange={(e) => updateFilter({ material: e.target.value })}
          className="w-full px-3 py-2 rounded-sm border border-hairline bg-white text-sm"
        >
          <option value="">Any Material</option>
          <option value="cotton">Cotton / Mulmul</option>
          <option value="silk">Silk</option>
          <option value="brass">Brass</option>
          <option value="wool">Wool</option>
          <option value="glass">Glass</option>
          <option value="wood">Sheesham Wood</option>
          <option value="clay">Terracotta Clay</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-subdued mb-1.5">Max Retail Price (INR)</label>
        <select
          value={maxPrice}
          onChange={(e) => updateFilter({ maxPrice: e.target.value })}
          className="w-full px-3 py-2 rounded-sm border border-hairline bg-white text-sm"
        >
          <option value="">Any Price</option>
          <option value="2500">Up to ₹2,500</option>
          <option value="5000">Up to ₹5,000</option>
          <option value="10000">Up to ₹10,000</option>
          <option value="25000">Up to ₹25,000</option>
        </select>
      </div>

      <div>
        <label className="block text-xs font-medium text-subdued mb-1.5">Max Lead Time</label>
        <select
          value={maxLead}
          onChange={(e) => updateFilter({ maxLead: e.target.value })}
          className="w-full px-3 py-2 rounded-sm border border-hairline bg-white text-sm"
        >
          <option value="">Any Lead Time</option>
          <option value="5">Within 5 days</option>
          <option value="10">Within 10 days</option>
          <option value="15">Within 15 days</option>
        </select>
      </div>

      <label className="flex items-center gap-2.5 cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={wholesaleOnly}
          onChange={(e) => updateFilter({ wholesale: e.target.checked })}
          className="rounded border-hairline text-forest"
        />
        <span className="text-xs font-medium text-charcoal">Wholesale-ready only</span>
      </label>

      <button
        type="button"
        onClick={clearFilters}
        className="text-xs text-terracotta hover:underline"
      >
        Reset all filters
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Search & Sort Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pb-4 border-b border-hairline">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-subdued absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={q}
            onChange={(e) => updateFilter({ q: e.target.value })}
            placeholder="Search Chikankari, Banarasi silk, brass, Lucknow..."
            aria-label="Search crafts"
            className="w-full pl-9 pr-3 py-2 rounded-sm border border-hairline bg-white text-sm"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-2 rounded-sm border border-hairline bg-white text-xs font-medium"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters
          </button>

          <span className="text-xs text-subdued tabular-nums">
            {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
          </span>

          <select
            value={sort}
            onChange={(e) => updateFilter({ sort: e.target.value })}
            aria-label="Sort products"
            className="px-3 py-2 rounded-sm border border-hairline bg-white text-xs font-medium"
          >
            <option value="featured">Curated Order</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="lead_asc">Shortest Production Time</option>
          </select>
        </div>
      </div>

      {/* Main Grid with Sidebar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="hidden lg:block lg:col-span-3 pr-2">{FilterControls}</aside>

        <div className="lg:col-span-9">
          {displayed.length === 0 ? (
            <div className="py-16 text-center bg-white rounded-md border border-hairline space-y-3">
              <p className="font-editorial text-2xl text-forest">No matching pieces found</p>
              <p className="text-sm text-subdued">
                Try broadening your district, material, or price filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="px-4 py-2 rounded-sm bg-forest text-ivory text-xs font-medium"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-x-6 gap-y-10">
                {displayed.map((item) => (
                  <Link
                    key={item.id}
                    href={`/products/${item.slug}`}
                    className="group block space-y-2.5"
                  >
                    <div className="overflow-hidden rounded-md border border-hairline bg-linen aspect-[3/4]">
                      <img
                        src={item.primaryImage}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                    </div>
                    <div className="pt-1 flex items-start justify-between gap-2">
                      <div>
                        <p className="text-xs text-subdued">{item.districtName}</p>
                        <h2 className="text-sm font-medium text-charcoal group-hover:text-forest mt-0.5 leading-snug">
                          {locale === "hi" ? item.nameHi : item.name}
                        </h2>
                        <p className="text-xs text-subdued mt-0.5">{item.workshopName}</p>
                      </div>
                      <p className="text-sm font-semibold text-forest tabular-nums shrink-0">
                        {formatInr(item.retailPricePaise)}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>

              {visibleCount < filtered.length && (
                <div className="mt-10 text-center">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((c) => c + 12)}
                    className="px-6 py-2.5 rounded-sm border border-forest/30 bg-white hover:bg-linen text-forest text-sm font-medium"
                  >
                    Load more pieces ({filtered.length - visibleCount} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Responsive Filter Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-forest-deep/40 flex justify-start">
          <div className="w-full max-w-xs bg-ivory h-full p-6 overflow-y-auto border-r border-hairline space-y-5">
            <div className="flex items-center justify-between border-b border-hairline pb-3">
              <h2 className="font-serif text-2xl text-forest">Filters</h2>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {FilterControls}
          </div>
        </div>
      )}
    </div>
  );
}
