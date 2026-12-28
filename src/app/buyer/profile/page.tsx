import { eq } from "drizzle-orm";
import { db, users, profiles } from "@/db";
import { getSession } from "@/server/auth";
import { BuyerNav } from "@/components/buyer/BuyerNav";

export const dynamic = "force-dynamic";

export default async function BuyerProfilePage() {
  const session = await getSession();
  const buyerId = session?.role === "BUYER" ? session.id : "usr_buyer_london";

  const [[user], [profile]] = await Promise.all([
    db.select().from(users).where(eq(users.id, buyerId)).limit(1),
    db.select().from(profiles).where(eq(profiles.userId, buyerId)).limit(1),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <p className="text-xs tracking-[0.12em] text-brass font-medium">BUYER PROFILE</p>
        <h1 className="font-editorial text-4xl text-forest">Account & Export Preferences</h1>
      </div>

      <BuyerNav activeHref="/buyer/profile" />

      <div className="p-6 rounded-md bg-white border border-hairline grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
        <div>
          <p className="text-xs text-subdued">Contact Name</p>
          <p className="font-medium text-charcoal mt-0.5">{user?.name ?? "Demo Buyer"}</p>
        </div>
        <div>
          <p className="text-xs text-subdued">Email</p>
          <p className="font-medium text-charcoal mt-0.5">{user?.email ?? "buyer@mayfair-atelier.example"}</p>
        </div>
        <div>
          <p className="text-xs text-subdued">Organization</p>
          <p className="font-medium text-charcoal mt-0.5">{profile?.organizationName ?? "Mayfair Botanical Atelier Ltd."}</p>
        </div>
        <div>
          <p className="text-xs text-subdued">Location & Currency</p>
          <p className="font-medium text-charcoal mt-0.5">
            {profile?.city ?? "London"}, {profile?.country ?? "United Kingdom"} · {profile?.preferredCurrency ?? "GBP"}
          </p>
        </div>
      </div>
    </div>
  );
}
