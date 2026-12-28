"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";

interface DistrictItem {
  id: string;
  slug: string;
  name: string;
  nameHi: string;
  odopProduct: string;
  odopProductHi: string;
  region: string;
  summary: string;
  summaryHi: string;
  heroImage: string;
  isPrimaryFocus: boolean;
}

export function DistrictDiscovery({
  districts,
  locale,
}: {
  districts: DistrictItem[];
  locale: "en" | "hi";
}) {
  const initial = districts.find((d) => d.isPrimaryFocus) ?? districts[0];
  const [selectedSlug, setSelectedSlug] = useState(initial?.slug ?? "lucknow");
  const active = districts.find((d) => d.slug === selectedSlug) ?? initial;

  if (!active) return null;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
      <div className="lg:col-span-5 grid grid-cols-2 gap-2.5 content-start">
        {districts.map((d) => {
          const isActive = d.slug === active.slug;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedSlug(d.slug)}
              className={`text-left p-4 rounded-sm border transition-colors ${
                isActive
                  ? "bg-forest text-ivory border-forest"
                  : "bg-white text-charcoal border-hairline hover:border-forest/40 hover:bg-linen/50"
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span className="font-medium text-sm">
                  {locale === "hi" ? d.nameHi : d.name}
                </span>
                {d.isPrimaryFocus && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-sm ${
                      isActive ? "bg-brass text-ivory" : "bg-linen text-forest"
                    }`}
                  >
                    Primary
                  </span>
                )}
              </div>
              <p
                className={`text-xs mt-1 line-clamp-1 ${
                  isActive ? "text-ivory/80" : "text-subdued"
                }`}
              >
                {locale === "hi" ? d.odopProductHi : d.odopProduct}
              </p>
            </button>
          );
        })}
      </div>

      <div className="lg:col-span-7 bg-white rounded-md border border-hairline overflow-hidden grid grid-cols-1 sm:grid-cols-12">
        <div className="sm:col-span-5 bg-linen min-h-[240px]">
          <img
            src={active.heroImage}
            alt={`${active.name} — ${active.odopProduct}`}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-5">
          <div className="space-y-3">
            <p className="text-xs text-brass font-medium flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" />
              {active.region}
            </p>
            <h3 className="font-editorial text-3xl sm:text-4xl text-forest">
              {locale === "hi" ? active.nameHi : active.name} —{" "}
              <span className="italic">
                {locale === "hi" ? active.odopProductHi : active.odopProduct}
              </span>
            </h3>
            <p className="text-sm text-charcoal/80 leading-relaxed">
              {locale === "hi" ? active.summaryHi : active.summary}
            </p>
          </div>
          <div className="flex flex-wrap gap-4 pt-2 border-t border-hairline">
            <Link
              href={`/districts/${active.slug}`}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-forest hover:text-terracotta"
            >
              Explore {active.name} <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href={`/marketplace?district=${active.slug}`}
              className="text-sm text-subdued hover:text-forest underline underline-offset-4"
            >
              Shop district crafts
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
