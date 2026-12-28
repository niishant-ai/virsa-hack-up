import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { db, districts } from "@/db";
import { getLocaleFromCookie } from "@/server/auth";

export const dynamic = "force-dynamic";

export default async function DistrictsPage() {
  const locale = getLocaleFromCookie();
  const rows = await db.select().from(districts);

  return (
    <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-10 lg:py-14 space-y-10">
      <div className="max-w-2xl space-y-2">
        <p className="text-xs tracking-[0.14em] text-brass font-medium">
          ONE DISTRICT ONE PRODUCT · UTTAR PRADESH
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl text-forest">
          {locale === "hi" ? "उत्तर प्रदेश के आठ शिल्प जिले" : "Eight craft districts of Uttar Pradesh"}
        </h1>
        <p className="text-sm text-subdued leading-relaxed">
          District-craft associations verified against Uttar Pradesh&apos;s One District One Product (ODOP) classifications. Lucknow Chikankari serves as TAANA&apos;s primary cluster demonstration.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {rows.map((d) => (
          <Link
            key={d.id}
            href={`/districts/${d.slug}`}
            className="group bg-white rounded-md border border-hairline overflow-hidden flex flex-col hover:border-forest/40 transition-colors"
          >
            <div className="aspect-[4/3] bg-linen overflow-hidden">
              <img
                src={d.heroImage}
                alt={`${d.name} ${d.odopProduct}`}
                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
            </div>
            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div className="space-y-1.5">
                <p className="text-[11px] text-brass font-medium flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {d.region}
                </p>
                <h2 className="font-editorial text-2xl text-forest">
                  {locale === "hi" ? d.nameHi : d.name}
                </h2>
                <p className="text-xs font-medium text-charcoal">
                  {locale === "hi" ? d.odopProductHi : d.odopProduct}
                </p>
                <p className="text-xs text-subdued line-clamp-3 leading-relaxed">
                  {locale === "hi" ? d.summaryHi : d.summary}
                </p>
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-forest group-hover:text-terracotta">
                Explore district <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
