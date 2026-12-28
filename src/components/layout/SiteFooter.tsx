import Link from "next/link";

export function SiteFooter({ locale }: { locale: "en" | "hi" }) {
  return (
    <footer className="overflow-hidden text-center pt-16 pb-6 px-4 bg-ivory border-t border-hairline/70 mt-12">
      <div className="virsa-w space-y-6">
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-semibold text-charcoal/80">
          <Link href="/marketplace" className="hover:text-forest transition-colors">
            {locale === "hi" ? "शिल्प संग्रह" : "Explore Crafts"}
          </Link>
          <Link href="/districts" className="hover:text-forest transition-colors">
            {locale === "hi" ? "उत्तर प्रदेश के जिले" : "UP Craft Districts"}
          </Link>
          <Link href="/verify" className="hover:text-forest transition-colors">
            {locale === "hi" ? "पासपोर्ट सत्यापन" : "Verify Passport"}
          </Link>
          <Link href="/wholesale" className="hover:text-forest transition-colors">
            {locale === "hi" ? "थोक योजना" : "Wholesale Planner"}
          </Link>
          <Link href="/demo" className="hover:text-forest transition-colors">
            {locale === "hi" ? "डेमो पोर्टल" : "Live Role Portals"}
          </Link>
          <Link href="/about" className="hover:text-forest transition-colors">
            {locale === "hi" ? "विरासत के बारे में" : "About VIRSA"}
          </Link>
        </div>

        <p className="mx-auto text-sm text-subdued max-w-xl leading-relaxed">
          Team QUAD: Vikki Kharwar, Shivam Shukla, Shubh Rai, Nishant Kumar. CAS, AKTU Lucknow.
          <br />
          <a
            href="https://github.com/niishant-ai/virsa-hack-up"
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-hairline hover:text-forest transition-colors"
          >
            Code on GitHub
          </a>{" "}
          · Powered by Neon PostgreSQL, Gemini 3.5 Flash Lite &amp; Vercel
        </p>

        <p className="mx-auto text-xs text-subdued/80 max-w-2xl">
          Chikankari reference photos from Wikimedia Commons (CC BY), cropped. Workshop &amp; artisan records are seeded demonstration entries on live Neon PostgreSQL.
        </p>
      </div>

      <div
        className="virsa-disp text-forest leading-[0.82] mt-8 select-none"
        style={{ fontSize: "23vw" }}
        aria-hidden="true"
      >
        VIRSA
      </div>
    </footer>
  );
}
