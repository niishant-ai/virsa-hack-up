import Link from "next/link";
import enMessages from "@/i18n/messages/en.json";
import hiMessages from "@/i18n/messages/hi.json";

export function ArtisanNav({
  locale,
  activeHref,
}: {
  locale: "en" | "hi";
  activeHref: string;
}) {
  const t = (locale === "hi" ? hiMessages : enMessages).artisan;
  const items = [
    { href: "/artisan", label: t.home },
    { href: "/artisan/requests", label: t.newRequests },
    { href: "/artisan/orders", label: t.myOrders },
    { href: "/artisan/capacity", label: t.capacity },
    { href: "/artisan/products", label: t.myProducts },
    { href: "/artisan/passports", label: t.passports },
    { href: "/artisan/earnings", label: t.earnings },
    { href: "/artisan/profile", label: t.profile },
  ];

  return (
    <nav
      aria-label="Artisan workspace navigation"
      className="flex gap-2 overflow-x-auto no-scrollbar py-1"
    >
      {items.map((item) => {
        const active = activeHref === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`min-h-[44px] inline-flex items-center px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap border transition-colors ${
              active
                ? "bg-forest text-ivory border-forest shadow-xs"
                : "bg-white text-charcoal border-hairline hover:bg-linen active:scale-[0.98]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
