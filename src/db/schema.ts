import {
  pgTable,
  pgEnum,
  text,
  integer,
  boolean,
  timestamp,
  uniqueIndex,
  index,
  jsonb,
} from "drizzle-orm/pg-core";

// ============================================================================
// ENUMS
// ============================================================================

export const userRoleEnum = pgEnum("user_role", [
  "BUYER",
  "ARTISAN",
  "COOPERATIVE",
  "REVIEWER",
  "ADMIN",
]);

export const trustStatusEnum = pgEnum("trust_status", [
  "SELF_DECLARED",
  "COOPERATIVE_REVIEWED",
  "INDEPENDENTLY_VERIFIED",
  "UNDER_REVIEW",
  "REVOKED",
]);

export const orderStatusEnum = pgEnum("order_status", [
  "DRAFT",
  "REQUESTED",
  "UNDER_REVIEW",
  "QUOTED",
  "ACCEPTED",
  "IN_PRODUCTION",
  "QUALITY_CHECK",
  "PACKED",
  "DISPATCHED",
  "DELIVERED",
  "CANCELLED",
  "DISPUTED",
]);

export const wholesaleStatusEnum = pgEnum("wholesale_status", [
  "REQUESTED",
  "ALLOCATION_DRAFT",
  "PENDING_ACCEPTANCE",
  "PARTIALLY_ACCEPTED",
  "CONFIRMED",
  "IN_PRODUCTION",
  "COMPLETED",
  "CANCELLED",
]);

export const allocationStatusEnum = pgEnum("allocation_status", [
  "PROPOSED",
  "ACCEPTED",
  "COUNTEROFFERED",
  "DECLINED",
  "IN_PRODUCTION",
  "QUALITY_CHECK",
  "COMPLETED",
  "CANCELLED",
]);

export const verificationStatusEnum = pgEnum("verification_status", [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "NEEDS_MORE_EVIDENCE",
]);

export const paymentStatusEnum = pgEnum("payment_status", [
  "PENDING",
  "SIMULATED_PAID",
  "PAID",
  "REFUNDED",
  "FAILED",
]);

export const shipmentStatusEnum = pgEnum("shipment_status", [
  "PREPARING",
  "PACKED",
  "IN_TRANSIT",
  "CUSTOMS_CLEARANCE",
  "DELIVERED",
]);

// ============================================================================
// USERS, AUTH & PROFILES
// ============================================================================

export const users = pgTable(
  "users",
  {
    id: text("id").primaryKey(),
    email: text("email").notNull(),
    name: text("name").notNull(),
    passwordHash: text("password_hash").notNull(),
    role: userRoleEnum("role").notNull().default("BUYER"),
    preferredLocale: text("preferred_locale").notNull().default("en"),
    isDemoAccount: boolean("is_demo_account").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => ({
    emailIdx: uniqueIndex("users_email_unique").on(t.email),
  })
);

export const accounts = pgTable("accounts", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  provider: text("provider").notNull(),
  providerAccountId: text("provider_account_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const sessions = pgTable("sessions", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  tokenHash: text("token_hash").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const profiles = pgTable("profiles", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  organizationName: text("organization_name"),
  country: text("country").notNull().default("India"),
  city: text("city"),
  preferredCurrency: text("preferred_currency").notNull().default("INR"),
  privatePhone: text("private_phone"), // Never exposed on public QR/passport routes
  privateAddress: text("private_address"), // Never exposed on public QR/passport routes
  bio: text("bio"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// ============================================================================
// ODOP DISTRICTS, CRAFTS, WORKSHOPS & ARTISANS
// ============================================================================

export const districts = pgTable(
  "districts",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    nameHi: text("name_hi").notNull(),
    odopProduct: text("odop_product").notNull(),
    odopProductHi: text("odop_product_hi").notNull(),
    region: text("region").notNull(),
    summary: text("summary").notNull(),
    summaryHi: text("summary_hi").notNull(),
    heritageStory: text("heritage_story").notNull(),
    heroImage: text("hero_image").notNull(),
    giNote: text("gi_note"), // Factual reference note only; never asserts unverified product GI
    latitude: text("latitude"),
    longitude: text("longitude"),
    isPrimaryFocus: boolean("is_primary_focus").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    slugIdx: uniqueIndex("districts_slug_unique").on(t.slug),
  })
);

export const crafts = pgTable(
  "crafts",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    nameHi: text("name_hi").notNull(),
    districtId: text("district_id")
      .notNull()
      .references(() => districts.id),
    description: text("description").notNull(),
    descriptionHi: text("description_hi").notNull(),
    typicalMaterials: text("typical_materials").notNull(),
    typicalLeadDays: integer("typical_lead_days").notNull().default(7),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    slugIdx: uniqueIndex("crafts_slug_unique").on(t.slug),
  })
);

export const workshops = pgTable(
  "workshops",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    nameHi: text("name_hi").notNull(),
    districtId: text("district_id")
      .notNull()
      .references(() => districts.id),
    craftId: text("craft_id")
      .notNull()
      .references(() => crafts.id),
    cooperativeId: text("cooperative_id").references(() => users.id),
    locality: text("locality").notNull(), // Public locality only (e.g., "Chowk, Lucknow")
    privateStreetAddress: text("private_street_address"), // Strictly private
    privatePhone: text("private_phone"), // Strictly private
    weeklyCapacityUnits: integer("weekly_capacity_units").notNull().default(8),
    finishingBufferDays: integer("finishing_buffer_days").notNull().default(2),
    qualityTier: text("quality_tier").notNull().default("PREMIUM"), // STANDARD | PREMIUM | HEIRLOOM
    supportedMaterials: text("supported_materials").notNull().default("Cotton,Muslin,Georgette"),
    baseWholesalePricePaise: integer("base_wholesale_price_paise").notNull().default(185000),
    verificationStatus: trustStatusEnum("verification_status").notNull().default("COOPERATIVE_REVIEWED"),
    story: text("story").notNull(),
    isDemoRecord: boolean("is_demo_record").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    slugIdx: uniqueIndex("workshops_slug_unique").on(t.slug),
  })
);

export const artisans = pgTable(
  "artisans",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id),
    workshopId: text("workshop_id")
      .notNull()
      .references(() => workshops.id),
    slug: text("slug").notNull(),
    consentedPublicName: text("consented_public_name").notNull(),
    consentedPublicNameHi: text("consented_public_name_hi").notNull(),
    craftSpecialty: text("craft_specialty").notNull(),
    yearsOfExperience: integer("years_of_experience").notNull().default(10),
    bio: text("bio").notNull(),
    bioHi: text("bio_hi").notNull(),
    portraitImage: text("portrait_image").notNull(),
    publicConsentGranted: boolean("public_consent_granted").notNull().default(true),
    isDemoRecord: boolean("is_demo_record").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    slugIdx: uniqueIndex("artisans_slug_unique").on(t.slug),
    userIdx: index("artisans_user_idx").on(t.userId),
  })
);

export const workshopMembers = pgTable("workshop_members", {
  id: text("id").primaryKey(),
  workshopId: text("workshop_id")
    .notNull()
    .references(() => workshops.id, { onDelete: "cascade" }),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  roleInWorkshop: text("role_in_workshop").notNull().default("ARTISAN"), // LEAD | ARTISAN | COORDINATOR
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// ============================================================================
// PRODUCTS, VARIANTS & INSTANCES
// ============================================================================

export const products = pgTable(
  "products",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    nameHi: text("name_hi").notNull(),
    workshopId: text("workshop_id")
      .notNull()
      .references(() => workshops.id),
    artisanId: text("artisan_id")
      .notNull()
      .references(() => artisans.id),
    districtId: text("district_id")
      .notNull()
      .references(() => districts.id),
    craftId: text("craft_id")
      .notNull()
      .references(() => crafts.id),
    materials: text("materials").notNull(),
    dimensions: text("dimensions").notNull(),
    retailPricePaise: integer("retail_price_paise").notNull(),
    wholesalePricePaise: integer("wholesale_price_paise").notNull(),
    minimumOrderQty: integer("minimum_order_qty").notNull().default(10),
    wholesaleAvailable: boolean("wholesale_available").notNull().default(true),
    productionLeadDays: integer("production_lead_days").notNull().default(7),
    stockQuantity: integer("stock_quantity").notNull().default(5),
    careInstructions: text("care_instructions").notNull(),
    story: text("story").notNull(),
    storyHi: text("story_hi").notNull(),
    evidenceStatus: trustStatusEnum("evidence_status").notNull().default("COOPERATIVE_REVIEWED"),
    primaryImage: text("primary_image").notNull(),
    tags: text("tags").notNull().default(""),
    isFeatured: boolean("is_featured").notNull().default(false),
    isPublished: boolean("is_published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (t) => ({
    slugIdx: uniqueIndex("products_slug_unique").on(t.slug),
    districtIdx: index("products_district_idx").on(t.districtId),
    craftIdx: index("products_craft_idx").on(t.craftId),
    workshopIdx: index("products_workshop_idx").on(t.workshopId),
  })
);

export const productImages = pgTable("product_images", {
  id: text("id").primaryKey(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  url: text("url").notNull(),
  altText: text("alt_text").notNull(),
  caption: text("caption"),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const productVariants = pgTable("product_variants", {
  id: text("id").primaryKey(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id, { onDelete: "cascade" }),
  label: text("label").notNull(), // e.g., "M / Ivory Cotton"
  sku: text("sku").notNull(),
  priceDeltaPaise: integer("price_delta_paise").notNull().default(0),
  stockQuantity: integer("stock_quantity").notNull().default(3),
});

export const productInstances = pgTable("product_instances", {
  id: text("id").primaryKey(),
  productId: text("product_id")
    .notNull()
    .references(() => products.id),
  workshopId: text("workshop_id")
    .notNull()
    .references(() => workshops.id),
  batchCode: text("batch_code").notNull(),
  producedAt: timestamp("produced_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// ============================================================================
// CRAFT PASSPORT & APPEND-ONLY PROVENANCE LEDGER
// ============================================================================

export const craftPassports = pgTable(
  "craft_passports",
  {
    id: text("id").primaryKey(),
    publicId: text("public_id").notNull(), // e.g., LKO-CHK-2026-0042
    productId: text("product_id")
      .notNull()
      .references(() => products.id),
    productInstanceId: text("product_instance_id").references(() => productInstances.id),
    workshopId: text("workshop_id")
      .notNull()
      .references(() => workshops.id),
    artisanId: text("artisan_id")
      .notNull()
      .references(() => artisans.id),
    issuerUserId: text("issuer_user_id")
      .notNull()
      .references(() => users.id),
    issuerName: text("issuer_name").notNull(),
    materialSummary: text("material_summary").notNull(),
    productionDate: text("production_date").notNull(),
    trustStatus: trustStatusEnum("trust_status").notNull().default("SELF_DECLARED"),
    currentLifecycleStatus: text("current_lifecycle_status").notNull().default("DISPATCHED"),
    evidenceSummary: text("evidence_summary").notNull(),
    revocationReason: text("revocation_reason"),
    revokedAt: timestamp("revoked_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    publicIdIdx: uniqueIndex("craft_passports_public_id_unique").on(t.publicId),
  })
);

export const provenanceEvents = pgTable(
  "provenance_events",
  {
    id: text("id").primaryKey(),
    passportId: text("passport_id")
      .notNull()
      .references(() => craftPassports.id, { onDelete: "cascade" }),
    sequenceNumber: integer("sequence_number").notNull(),
    stageCode: text("stage_code").notNull(),
    title: text("title").notNull(),
    titleHi: text("title_hi").notNull(),
    description: text("description").notNull(),
    actorUserId: text("actor_user_id")
      .notNull()
      .references(() => users.id),
    actorName: text("actor_name").notNull(),
    actorRole: text("actor_role").notNull(),
    locationLabel: text("location_label").notNull(), // Locality only, never home address
    evidenceReference: text("evidence_reference"),
    isCorrection: boolean("is_correction").notNull().default(false),
    correctionOfEventId: text("correction_of_event_id"),
    previousHash: text("previous_hash").notNull(),
    eventHash: text("event_hash").notNull(),
    signature: text("signature").notNull(), // HMAC-SHA256 using server key
    occurredAt: timestamp("occurred_at", { withTimezone: true }).notNull(),
    recordedAt: timestamp("recorded_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    passportSeqIdx: uniqueIndex("provenance_passport_seq_unique").on(
      t.passportId,
      t.sequenceNumber
    ),
  })
);

export const verificationRequests = pgTable("verification_requests", {
  id: text("id").primaryKey(),
  passportId: text("passport_id")
    .notNull()
    .references(() => craftPassports.id),
  requestedByUserId: text("requested_by_user_id")
    .notNull()
    .references(() => users.id),
  reviewedByUserId: text("reviewed_by_user_id").references(() => users.id),
  targetTrustStatus: trustStatusEnum("target_trust_status").notNull(),
  status: verificationStatusEnum("status").notNull().default("PENDING"),
  evidenceNotes: text("evidence_notes").notNull(),
  reviewerNotes: text("reviewer_notes"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
});

export const evidenceFiles = pgTable("evidence_files", {
  id: text("id").primaryKey(),
  passportId: text("passport_id")
    .notNull()
    .references(() => craftPassports.id, { onDelete: "cascade" }),
  provenanceEventId: text("provenance_event_id").references(() => provenanceEvents.id),
  label: text("label").notNull(),
  fileType: text("file_type").notNull(),
  referenceUrl: text("reference_url").notNull(),
  sha256Digest: text("sha256_digest").notNull(),
  uploadedByUserId: text("uploaded_by_user_id")
    .notNull()
    .references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const qrScanEvents = pgTable("qr_scan_events", {
  id: text("id").primaryKey(),
  publicIdQueried: text("public_id_queried").notNull(),
  passportId: text("passport_id").references(() => craftPassports.id),
  outcome: text("outcome").notNull(), // VALID | UNKNOWN | REVOKED | INTEGRITY_WARNING | SUSPICIOUS_REPORTED
  suspiciousReportNote: text("suspicious_report_note"),
  reporterLocation: text("reporter_location"),
  scannedAt: timestamp("scanned_at", { withTimezone: true }).defaultNow().notNull(),
});

// ============================================================================
// CAPACITY-AWARE WHOLESALE ENGINE & COOPERATIVE ALLOCATION
// ============================================================================

export const workshopCapacity = pgTable(
  "workshop_capacity",
  {
    id: text("id").primaryKey(),
    workshopId: text("workshop_id")
      .notNull()
      .references(() => workshops.id, { onDelete: "cascade" }),
    weekStartDate: text("week_start_date").notNull(), // ISO YYYY-MM-DD (Monday)
    totalUnits: integer("total_units").notNull(),
    committedUnits: integer("committed_units").notNull().default(0),
    eligibleProductionDays: integer("eligible_production_days").notNull().default(6),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    workshopWeekUnique: uniqueIndex("workshop_capacity_week_unique").on(
      t.workshopId,
      t.weekStartDate
    ),
  })
);

export const wholesaleRequests = pgTable("wholesale_requests", {
  id: text("id").primaryKey(),
  referenceCode: text("reference_code").notNull(), // e.g., WHL-2026-001
  buyerId: text("buyer_id")
    .notNull()
    .references(() => users.id),
  buyerOrganization: text("buyer_organization").notNull(),
  destinationCountry: text("destination_country").notNull().default("United Kingdom"),
  preferredCurrency: text("preferred_currency").notNull().default("GBP"),
  productId: text("product_id").references(() => products.id),
  districtId: text("district_id")
    .notNull()
    .references(() => districts.id),
  craftId: text("craft_id")
    .notNull()
    .references(() => crafts.id),
  title: text("title").notNull(),
  material: text("material").notNull(),
  qualityTier: text("quality_tier").notNull().default("PREMIUM"),
  requestedQuantity: integer("requested_quantity").notNull(),
  deliveryWindowDays: integer("delivery_window_days").notNull(),
  targetDeliveryDate: text("target_delivery_date").notNull(), // ISO YYYY-MM-DD
  maxUnitBudgetPaise: integer("max_unit_budget_paise").notNull(),
  notes: text("notes"),
  status: wholesaleStatusEnum("status").notNull().default("REQUESTED"),
  isFeasible: boolean("is_feasible").notNull().default(false),
  capacityShortfall: integer("capacity_shortfall").notNull().default(0),
  earliestFeasibleDate: text("earliest_feasible_date"),
  allocationExplanation: text("allocation_explanation"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const quotes = pgTable("quotes", {
  id: text("id").primaryKey(),
  wholesaleRequestId: text("wholesale_request_id")
    .notNull()
    .references(() => wholesaleRequests.id, { onDelete: "cascade" }),
  issuedByUserId: text("issued_by_user_id")
    .notNull()
    .references(() => users.id),
  merchandiseSubtotalPaise: integer("merchandise_subtotal_paise").notNull(),
  estimatedShippingPaise: integer("estimated_shipping_paise").notNull().default(0),
  estimatedTaxesDutiesNote: text("estimated_taxes_duties_note").notNull(),
  estimatedCompletionDate: text("estimated_completion_date").notNull(),
  status: text("status").notNull().default("DRAFT"), // DRAFT | SENT | ACCEPTED | REVISED | EXPIRED
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const quoteItems = pgTable("quote_items", {
  id: text("id").primaryKey(),
  quoteId: text("quote_id")
    .notNull()
    .references(() => quotes.id, { onDelete: "cascade" }),
  workshopId: text("workshop_id")
    .notNull()
    .references(() => workshops.id),
  allocatedQuantity: integer("allocated_quantity").notNull(),
  unitPricePaise: integer("unit_price_paise").notNull(),
  lineTotalPaise: integer("line_total_paise").notNull(),
  estimatedCompletionDate: text("estimated_completion_date").notNull(),
});

export const capacityReservations = pgTable("capacity_reservations", {
  id: text("id").primaryKey(),
  workshopId: text("workshop_id")
    .notNull()
    .references(() => workshops.id),
  wholesaleRequestId: text("wholesale_request_id").references(() => wholesaleRequests.id),
  orderAllocationId: text("order_allocation_id"),
  weekStartDate: text("week_start_date").notNull(),
  reservedUnits: integer("reserved_units").notNull(),
  status: text("status").notNull().default("ACTIVE"), // ACTIVE | RELEASED
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  releasedAt: timestamp("released_at", { withTimezone: true }),
});

// ============================================================================
// ORDERS, ALLOCATIONS, SUPPLY CHAIN UPDATES, PAYMENTS & SHIPMENTS
// ============================================================================

export const orders = pgTable("orders", {
  id: text("id").primaryKey(),
  orderNumber: text("order_number").notNull(), // e.g., TNA-2026-1001
  buyerId: text("buyer_id")
    .notNull()
    .references(() => users.id),
  wholesaleRequestId: text("wholesale_request_id").references(() => wholesaleRequests.id),
  orderType: text("order_type").notNull().default("RETAIL"), // RETAIL | WHOLESALE
  status: orderStatusEnum("status").notNull().default("REQUESTED"),
  destinationCountry: text("destination_country").notNull().default("India"),
  shippingCity: text("shipping_city").notNull().default("Lucknow"),
  currencyCode: text("currency_code").notNull().default("INR"),
  merchandiseSubtotalPaise: integer("merchandise_subtotal_paise").notNull(),
  shippingEstimatePaise: integer("shipping_estimate_paise").notNull().default(0),
  taxesNote: text("taxes_note").notNull().default("GST / destination customs calculated separately"),
  totalPaise: integer("total_paise").notNull(),
  estimatedDispatchDate: text("estimated_dispatch_date"),
  isSimulatedCheckout: boolean("is_simulated_checkout").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const orderItems = pgTable("order_items", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  productId: text("product_id")
    .notNull()
    .references(() => products.id),
  workshopId: text("workshop_id")
    .notNull()
    .references(() => workshops.id),
  productName: text("product_name").notNull(),
  quantity: integer("quantity").notNull(),
  unitPricePaise: integer("unit_price_paise").notNull(),
  lineTotalPaise: integer("line_total_paise").notNull(),
  passportPublicId: text("passport_public_id"),
});

export const orderAllocations = pgTable("order_allocations", {
  id: text("id").primaryKey(),
  wholesaleRequestId: text("wholesale_request_id")
    .notNull()
    .references(() => wholesaleRequests.id, { onDelete: "cascade" }),
  orderId: text("order_id").references(() => orders.id),
  workshopId: text("workshop_id")
    .notNull()
    .references(() => workshops.id),
  proposedQuantity: integer("proposed_quantity").notNull(),
  acceptedQuantity: integer("accepted_quantity").notNull().default(0),
  completedUnits: integer("completed_units").notNull().default(0),
  qualityCheckUnits: integer("quality_check_units").notNull().default(0),
  inProductionUnits: integer("in_production_units").notNull().default(0),
  unitPricePaise: integer("unit_price_paise").notNull(),
  counterOfferPricePaise: integer("counter_offer_price_paise"),
  counterOfferNotes: text("counter_offer_notes"),
  estimatedCompletionDate: text("estimated_completion_date").notNull(),
  status: allocationStatusEnum("status").notNull().default("PROPOSED"),
  capacityReserved: boolean("capacity_reserved").notNull().default(false),
  respondedAt: timestamp("responded_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const productionUpdates = pgTable("production_updates", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  orderAllocationId: text("order_allocation_id").references(() => orderAllocations.id),
  actorUserId: text("actor_user_id")
    .notNull()
    .references(() => users.id),
  actorName: text("actor_name").notNull(),
  previousStage: orderStatusEnum("previous_stage").notNull(),
  newStage: orderStatusEnum("new_stage").notNull(),
  unitsCompletedDelta: integer("units_completed_delta").notNull().default(0),
  notes: text("notes").notNull(),
  notesHi: text("notes_hi"),
  evidenceReference: text("evidence_reference"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const payments = pgTable("payments", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  amountPaise: integer("amount_paise").notNull(),
  currencyCode: text("currency_code").notNull().default("INR"),
  status: paymentStatusEnum("status").notNull().default("SIMULATED_PAID"),
  provider: text("provider").notNull().default("DEMO_SIMULATED_CHECKOUT"),
  referenceId: text("reference_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const shipments = pgTable("shipments", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  carrier: text("carrier").notNull(),
  trackingNumber: text("tracking_number").notNull(),
  destinationCountry: text("destination_country").notNull(),
  status: shipmentStatusEnum("status").notNull().default("PREPARING"),
  dispatchedAt: timestamp("dispatched_at", { withTimezone: true }),
  estimatedArrivalDate: text("estimated_arrival_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

// ============================================================================
// WISHLISTS, CART, MESSAGES, NOTIFICATIONS & AUDIT LOGS
// ============================================================================

export const wishlists = pgTable(
  "wishlists",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    userProductUnique: uniqueIndex("wishlists_user_product_unique").on(
      t.userId,
      t.productId
    ),
  })
);

export const cartItems = pgTable(
  "cart_items",
  {
    id: text("id").primaryKey(),
    userId: text("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    quantity: integer("quantity").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => ({
    userProductUnique: uniqueIndex("cart_user_product_unique").on(
      t.userId,
      t.productId
    ),
  })
);

export const notifications = pgTable("notifications", {
  id: text("id").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  body: text("body").notNull(),
  linkHref: text("link_href"),
  isRead: boolean("is_read").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const auditLogs = pgTable("audit_logs", {
  id: text("id").primaryKey(),
  actorUserId: text("actor_user_id").references(() => users.id),
  action: text("action").notNull(),
  entityType: text("entity_type").notNull(),
  entityId: text("entity_id").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
