import Link from "next/link";
import { eq, desc } from "drizzle-orm";
import { db, verificationRequests, craftPassports, products, qrScanEvents } from "@/db";
import { VerificationQueueClient } from "@/components/admin/VerificationQueueClient";

export const dynamic = "force-dynamic";

export default async function CooperativeVerificationPage() {
  const [reqs, suspicious] = await Promise.all([
    db
      .select({
        vreq: verificationRequests,
        passport: craftPassports,
        product: products,
      })
      .from(verificationRequests)
      .innerJoin(craftPassports, eq(verificationRequests.passportId, craftPassports.id))
      .innerJoin(products, eq(craftPassports.productId, products.id))
      .orderBy(desc(verificationRequests.createdAt)),
    db
      .select()
      .from(qrScanEvents)
      .where(eq(qrScanEvents.outcome, "SUSPICIOUS_REPORTED"))
      .orderBy(desc(qrScanEvents.scannedAt))
      .limit(10),
  ]);

  return (
    <div className="max-w-editorial mx-auto px-4 sm:px-6 lg:px-10 py-10 space-y-8">
      <div className="flex items-center justify-between border-b border-hairline pb-4">
        <div>
          <p className="text-xs tracking-[0.14em] text-brass font-medium">COOPERATIVE WORKSPACE</p>
          <h1 className="font-editorial text-4xl text-forest">Craft Passport Verification Queue</h1>
        </div>
        <Link href="/cooperative" className="text-xs font-medium text-forest underline">
          ← Back to Cooperative Hub
        </Link>
      </div>

      <VerificationQueueClient
        items={reqs.map((r) => ({
          id: r.vreq.id,
          passportPublicId: r.passport.publicId,
          productName: r.product.name,
          currentTrustStatus: r.passport.trustStatus,
          targetTrustStatus: r.vreq.targetTrustStatus,
          status: r.vreq.status,
          evidenceNotes: r.vreq.evidenceNotes,
          reviewerNotes: r.vreq.reviewerNotes,
        }))}
        suspiciousScans={suspicious}
      />
    </div>
  );
}
