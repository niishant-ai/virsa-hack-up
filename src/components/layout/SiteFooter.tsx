import Link from "next/link";

export function SiteFooter({ locale }: { locale: "en" | "hi" }) {
  return (
    <footer className="bg-forest-deep text-ivory/90 border-t border-forest mt-20">
      <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-ivory/15">
          <div className="md:col-span-4 space-y-3">
            <div className="flex items-center gap-2.5">
              <img
                src="/brand/taana-mark.svg"
                alt=""
                width={24}
                height={24}
                className="w-6 h-6 brightness-200"
              />
              <span className="font-serif text-2xl tracking-[0.14em] text-ivory">
                TAANA
              </span>
            </div>
            <p className="text-sm text-ivory/75 max-w-sm leading-relaxed">
              {locale === "hi"
                ? "उत्तर प्रदेश के एक जिला एक उत्पाद (ODOP) शिल्पों के लिए हस्तनिर्मित प्रामाणिकता, कारीगर कार्यक्षेत्र और क्षमता-आधारित थोक वाणिज्य मंच।"
                : "Digital commerce, Craft Passports, and capacity-aware wholesale infrastructure connecting Uttar Pradesh's ODOP artisans with domestic and international buyers."}
            </p>
            <p className="text-xs text-brass">
              Hack Uttar Pradesh 2026 · Problem Statement 02 · Team QUAD
            </p>
          </div>

          <div className="md:col-span-2 space-y-2.5">
            <p className="text-xs font-semibold tracking-wider text-brass">Explore</p>
            <ul className="space-y-2 text-sm text-ivory/80">
              <li><Link href="/marketplace" className="hover:text-ivory">Marketplace</Link></li>
              <li><Link href="/districts" className="hover:text-ivory">UP Craft Districts</Link></li>
              <li><Link href="/wholesale" className="hover:text-ivory">Wholesale Orders</Link></li>
              <li><Link href="/verify" className="hover:text-ivory">Verify a Craft Passport</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-semibold tracking-wider text-brass">Workspaces</p>
            <ul className="space-y-2 text-sm text-ivory/80">
              <li><Link href="/demo" className="hover:text-ivory">Interactive Demo Roles</Link></li>
              <li><Link href="/buyer" className="hover:text-ivory">Buyer Workspace</Link></li>
              <li><Link href="/artisan" className="hover:text-ivory">Artisan Workspace (हिन्दी / EN)</Link></li>
              <li><Link href="/cooperative" className="hover:text-ivory">Cooperative Allocation Hub</Link></li>
              <li><Link href="/about" className="hover:text-ivory">About TAANA & Team QUAD</Link></li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <p className="text-xs font-semibold tracking-wider text-brass">Team QUAD · CAS, AKTU Lucknow</p>
            <ul className="space-y-1.5 text-xs text-ivory/75">
              <li>Vikki Kharwar — Team Leader & Product</li>
              <li>Shivam Shukla — Backend & Architecture</li>
              <li>Shubh Rai — Frontend & User Experience</li>
              <li>Nishant Kumar — Quality Engineering & Deployment</li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-ivory/60">
          <p>
            Demonstration dataset uses clearly identified fictional workshops & artisan records. Craft photography is AI-generated illustrative imagery.
          </p>
          <p>Centre for Advanced Studies, AKTU Lucknow · 2026</p>
        </div>
      </div>
    </footer>
  );
}
