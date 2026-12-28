import Link from "next/link";
import { desc } from "drizzle-orm";
import { db, orders } from "@/db";
import { formatInr } from "@/lib/utils";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const rows = await db.select().from(orders).orderBy(desc(orders.createdAt));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <p className="text-xs tracking-[0.12em] text-brass font-medium">ORDER OVERSIGHT</p>
        <h1 className="font-editorial text-4xl text-forest">Platform Orders ({rows.length})</h1>
      </div>

      <AdminNav activeHref="/admin/orders" />

      <div className="rounded-md bg-white border border-hairline overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-linen text-xs text-subdued border-b border-hairline">
            <tr>
              <th className="py-3 px-4">Order #</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Destination</th>
              <th className="py-3 px-4">Stage</th>
              <th className="py-3 px-4">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {rows.map((o) => (
              <tr key={o.id}>
                <td className="py-3 px-4 font-mono text-xs text-forest">
                  <Link href={`/buyer/orders/${o.id}`} className="hover:underline">
                    {o.orderNumber}
                  </Link>
                </td>
                <td className="py-3 px-4 text-subdued">{o.orderType}</td>
                <td className="py-3 px-4 text-subdued">
                  {o.shippingCity}, {o.destinationCountry}
                </td>
                <td className="py-3 px-4 font-medium text-charcoal">{o.status.replace(/_/g, " ")}</td>
                <td className="py-3 px-4 tabular-nums font-semibold text-forest">
                  {formatInr(o.totalPaise)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
