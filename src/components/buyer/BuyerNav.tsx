import Link from "next/link";

const LINKS = [
  { href: "/buyer", label: "Overview" },
  { href: "/buyer/orders", label: "Orders" },
  { href: "/buyer/quotes", label: "Wholesale Quotes" },
  { href: "/buyer/saved", label: "Saved Crafts" },
  { href: "/buyer/profile", label: "Profile" },
];

export function BuyerNav({ activeHref }: { activeHref: string }) {
  return (
    <nav className="flex flex-wrap gap-2 border-b border-hairline pb-3" aria-label="Buyer Workspace">
      {LINKS.map((item) => {
        const active = activeHref === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`px-3.5 py-2 rounded-sm text-sm font-medium transition-colors ${
              active
                ? "bg-forest text-ivory"
                : "bg-white border border-hairline text-charcoal hover:border-forest/40"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
