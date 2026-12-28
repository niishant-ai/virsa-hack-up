import Link from "next/link";

export default function AboutPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 lg:py-16 space-y-10">
      <div className="space-y-3">
        <p className="text-xs tracking-[0.14em] text-brass font-medium">
          ABOUT VIRSA · HACK UTTAR PRADESH 2026
        </p>
        <h1 className="font-editorial text-5xl text-[#2b251f]">
          Craft provenance and fair capacity for Uttar Pradesh&apos;s artisans
        </h1>
        <p className="text-base text-charcoal/80 leading-relaxed">
          VIRSA is an original digital commerce, product provenance, and capacity-aware wholesale platform built for Problem Statement 02 (ODOP &amp; Cultural Heritage Tech) at Hack Uttar Pradesh 2026. Anchored in Lucknow Chikankari and spanning eight UP ODOP craft districts, VIRSA demonstrates how traditional workshops can participate in domestic and international trade without requiring advanced digital literacy.
        </p>
      </div>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="p-6 rounded-[24px] bg-[#fffdf6] border border-[#ddcfa9]/80 shadow-xs space-y-2">
          <h2 className="font-editorial text-2xl text-[#2b251f]">Four Integrated Capabilities</h2>
          <ul className="space-y-1.5 text-sm text-charcoal/80">
            <li>· Craft Passport with append-only hash-chained provenance and explicit trust states</li>
            <li>· Mobile-first bilingual (हिन्दी / English) Artisan Workspace</li>
            <li>· Deterministic Capacity-Aware Multi-Workshop Wholesale Allocation Engine</li>
            <li>· End-to-end Supply Chain &amp; Distributed Order Intelligence</li>
          </ul>
        </div>
        <div className="p-6 rounded-[24px] bg-[#fffdf6] border border-[#ddcfa9]/80 shadow-xs space-y-2">
          <h2 className="font-editorial text-2xl text-[#2b251f]">Team QUAD · CAS, AKTU Lucknow</h2>
          <ul className="space-y-1.5 text-sm text-charcoal/80">
            <li><strong>Vikki Kharwar</strong> — Team Leader &amp; Product</li>
            <li><strong>Shivam Shukla</strong> — Backend &amp; Architecture</li>
            <li><strong>Shubh Rai</strong> — Frontend &amp; User Experience</li>
            <li><strong>Nishant Kumar</strong> — Quality Engineering &amp; Deployment</li>
          </ul>
        </div>
      </section>

      <div className="p-5 rounded-md bg-linen/70 border border-hairline text-xs text-subdued leading-relaxed space-y-2">
        <p className="font-semibold text-forest">Transparency &amp; Demonstration Data Notice</p>
        <p>
          All workshops, artisan names, buyers, and orders in the live demonstration dataset are fictional sample records created to illustrate realistic workflows. Product photography consists of original AI-generated editorial illustrations. VIRSA does not claim official government partnership or unauthorized Geographical Indication certification.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/demo"
          className="px-5 py-2.5 rounded-sm bg-forest text-ivory text-sm font-medium"
        >
          Explore Demo Roles
        </Link>
        <Link
          href="/wholesale"
          className="px-5 py-2.5 rounded-sm border border-forest/30 bg-white text-forest text-sm font-medium"
        >
          Try the Wholesale Engine
        </Link>
      </div>
    </div>
  );
}
