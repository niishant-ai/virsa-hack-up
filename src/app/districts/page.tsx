import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { db, districts } from "@/db";
import { getLocaleFromCookie } from "@/server/auth";
import { ProductImageSlideshow } from "@/components/ui/ProductImageSlideshow";

export const dynamic = "force-dynamic";

export default async function DistrictsPage() {
  const locale = getLocaleFromCookie();
  const allDistricts = await db.select().from(districts);

  return (
    <div className="virsa-pat p-brocade pb-16">
      <div className="virsa-w pt-4 sm:pt-8 space-y-8">
        <div className="max-w-2xl space-y-3">
          <p className="text-[11px] tracking-[0.16em] uppercase text-[#8a6532] font-semibold">
            Uttar Pradesh · One District One Product
          </p>
          <h1 className="virsa-disp text-4xl sm:text-6xl text-[#2b251f] leading-[1.02]">
            {locale === "hi" ? "आठ जिले, आठ जीवंत शिल्प" : "Eight districts, eight living crafts"}
          </h1>
          <p className="text-sm sm:text-base text-[#6a6055] leading-relaxed">
            District-craft clusters mapped to Uttar Pradesh&apos;s One District One Product (ODOP) heritage, anchored by Lucknow Chikankari across VIRSA&apos;s verified workshops.
          </p>
        </div>

        {/* 2-Column Mobile Grid of Rich District Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
          {allDistricts.map((d, idx) => (
            <Link
              key={d.id}
              href={`/districts/${d.slug}`}
              className="group bg-[#fffdf6] rounded-[20px] sm:rounded-[24px] p-2 sm:p-2.5 border border-[#ddcfa9]/80 shadow-[0_2px_12px_rgba(43,37,31,0.04)] hover:shadow-[0_14px_34px_rgba(43,37,31,0.1)] hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <ProductImageSlideshow
                  primaryImage={d.heroImage}
                  alt={d.name}
                  intervalMs={3800 + (idx % 4) * 500}
                  aspectClass="aspect-square"
                  roundedClass="rounded-[14px] sm:rounded-[18px]"
                  showDots
                />
                <div className="px-1 pt-2.5 space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#8a6532] truncate">
                    {d.region}
                  </p>
                  <h2 className="virsa-disp text-base sm:text-xl text-[#2b251f] group-hover:text-[#14594a] transition-colors">
                    {locale === "hi" ? d.nameHi : d.name}
                  </h2>
                  <p className="text-[11px] sm:text-xs font-semibold text-[#6a6055] truncate">
                    {locale === "hi" ? d.odopProductHi : d.odopProduct}
                  </p>
                </div>
              </div>

              <div className="px-1 pt-2.5 mt-2 border-t border-[#ddcfa9]/50 flex items-center justify-between text-[11px] font-semibold text-[#2b251f]">
                <span>Explore cluster</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#8a6532] group-hover:translate-x-0.5 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
