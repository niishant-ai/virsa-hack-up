import { eq, desc } from "drizzle-orm";
import { db, verificationRequests, craftPassports, products, qrScanEvents } from "@/db";
import { AdminNav } from "@/components/admin/AdminNav";
import { VerificationQueueClient } from "@/components/admin/VerificationQueueClient";

export const dynamic = "force-dynamic";

export default async function AdminVerificationsPage() {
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
      .limit(20),
  ]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 space-y-6">
      <div>
        <p className="text-xs tracking-[0.12em] text-brass font-medium">VERIFICATION GOVERNANCE</p>
        <h1 className="font-editorial text-4xl text-forest">
          Trust Review Queue & Suspicious Scan Alerts
        </h1>
      </div>

      <AdminNav activeHref="/admin/verifications" />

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
