import Link from "next/link";
import { eq, desc } from "drizzle-orm";
import { db, products, workshops, districts } from "@/db";
import { formatInr } from "@/lib/utils";
import { AdminNav } from "@/components/admin/AdminNav";
import { TrustBadge } from "@/components/ui/TrustBadge";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const rows = await db
    .select({ product: products, workshop: workshops, district: districts })
    .from(products)
    .leftJoin(workshops, eq(products.workshopId, workshops.id))
    .leftJoin(districts, eq(products.districtId, districts.id))
    .orderBy(desc(products.createdAt));

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <p className="text-xs tracking-[0.12em] text-brass font-medium">CATALOG AUDIT</p>
        <h1 className="font-editorial text-4xl text-forest">Listed Products ({rows.length})</h1>
      </div>

      <AdminNav activeHref="/admin/products" />

      <div className="rounded-md bg-white border border-hairline overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-linen text-xs text-subdued border-b border-hairline">
            <tr>
              <th className="py-3 px-4">Product</th>
              <th className="py-3 px-4">District</th>
              <th className="py-3 px-4">Workshop</th>
              <th className="py-3 px-4">Retail</th>
              <th className="py-3 px-4">Trust State</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-hairline">
            {rows.map(({ product, workshop, district }) => (
              <tr key={product.id}>
                <td className="py-3 px-4 font-medium text-charcoal">
                  <Link href={`/products/${product.slug}`} className="hover:underline">
                    {product.name}
                  </Link>
                </td>
                <td className="py-3 px-4 text-subdued">{district?.name}</td>
                <td className="py-3 px-4 text-subdued">{workshop?.name}</td>
                <td className="py-3 px-4 tabular-nums font-medium text-forest">
                  {formatInr(product.retailPricePaise)}
                </td>
                <td className="py-3 px-4">
                  <TrustBadge status={product.evidenceStatus} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
