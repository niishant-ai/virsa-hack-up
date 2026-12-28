CREATE TYPE "public"."allocation_status" AS ENUM('PROPOSED', 'ACCEPTED', 'COUNTEROFFERED', 'DECLINED', 'IN_PRODUCTION', 'QUALITY_CHECK', 'COMPLETED', 'CANCELLED');--> statement-breakpoint
CREATE TYPE "public"."order_status" AS ENUM('DRAFT', 'REQUESTED', 'UNDER_REVIEW', 'QUOTED', 'ACCEPTED', 'IN_PRODUCTION', 'QUALITY_CHECK', 'PACKED', 'DISPATCHED', 'DELIVERED', 'CANCELLED', 'DISPUTED');--> statement-breakpoint
CREATE TYPE "public"."payment_status" AS ENUM('PENDING', 'SIMULATED_PAID', 'PAID', 'REFUNDED', 'FAILED');--> statement-breakpoint
CREATE TYPE "public"."shipment_status" AS ENUM('PREPARING', 'PACKED', 'IN_TRANSIT', 'CUSTOMS_CLEARANCE', 'DELIVERED');--> statement-breakpoint
CREATE TYPE "public"."trust_status" AS ENUM('SELF_DECLARED', 'COOPERATIVE_REVIEWED', 'INDEPENDENTLY_VERIFIED', 'UNDER_REVIEW', 'REVOKED');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('BUYER', 'ARTISAN', 'COOPERATIVE', 'REVIEWER', 'ADMIN');--> statement-breakpoint
CREATE TYPE "public"."verification_status" AS ENUM('PENDING', 'APPROVED', 'REJECTED', 'NEEDS_MORE_EVIDENCE');--> statement-breakpoint
CREATE TYPE "public"."wholesale_status" AS ENUM('REQUESTED', 'ALLOCATION_DRAFT', 'PENDING_ACCEPTANCE', 'PARTIALLY_ACCEPTED', 'CONFIRMED', 'IN_PRODUCTION', 'COMPLETED', 'CANCELLED');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"provider" text NOT NULL,
	"provider_account_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "artisans" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"workshop_id" text NOT NULL,
	"slug" text NOT NULL,
	"consented_public_name" text NOT NULL,
	"consented_public_name_hi" text NOT NULL,
	"craft_specialty" text NOT NULL,
	"years_of_experience" integer DEFAULT 10 NOT NULL,
	"bio" text NOT NULL,
	"bio_hi" text NOT NULL,
	"portrait_image" text NOT NULL,
	"public_consent_granted" boolean DEFAULT true NOT NULL,
	"is_demo_record" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" text PRIMARY KEY NOT NULL,
	"actor_user_id" text,
	"action" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text NOT NULL,
	"metadata" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "capacity_reservations" (
	"id" text PRIMARY KEY NOT NULL,
	"workshop_id" text NOT NULL,
	"wholesale_request_id" text,
	"order_allocation_id" text,
	"week_start_date" text NOT NULL,
	"reserved_units" integer NOT NULL,
	"status" text DEFAULT 'ACTIVE' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"released_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "cart_items" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"product_id" text NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "craft_passports" (
	"id" text PRIMARY KEY NOT NULL,
	"public_id" text NOT NULL,
	"product_id" text NOT NULL,
	"product_instance_id" text,
	"workshop_id" text NOT NULL,
	"artisan_id" text NOT NULL,
	"issuer_user_id" text NOT NULL,
	"issuer_name" text NOT NULL,
	"material_summary" text NOT NULL,
	"production_date" text NOT NULL,
	"trust_status" "trust_status" DEFAULT 'SELF_DECLARED' NOT NULL,
	"current_lifecycle_status" text DEFAULT 'DISPATCHED' NOT NULL,
	"evidence_summary" text NOT NULL,
	"revocation_reason" text,
	"revoked_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crafts" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"name_hi" text NOT NULL,
	"district_id" text NOT NULL,
	"description" text NOT NULL,
	"description_hi" text NOT NULL,
	"typical_materials" text NOT NULL,
	"typical_lead_days" integer DEFAULT 7 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "districts" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"name_hi" text NOT NULL,
	"odop_product" text NOT NULL,
	"odop_product_hi" text NOT NULL,
	"region" text NOT NULL,
	"summary" text NOT NULL,
	"summary_hi" text NOT NULL,
	"heritage_story" text NOT NULL,
	"hero_image" text NOT NULL,
	"gi_note" text,
	"latitude" text,
	"longitude" text,
	"is_primary_focus" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "evidence_files" (
	"id" text PRIMARY KEY NOT NULL,
	"passport_id" text NOT NULL,
	"provenance_event_id" text,
	"label" text NOT NULL,
	"file_type" text NOT NULL,
	"reference_url" text NOT NULL,
	"sha256_digest" text NOT NULL,
	"uploaded_by_user_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"link_href" text,
	"is_read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order_allocations" (
	"id" text PRIMARY KEY NOT NULL,
	"wholesale_request_id" text NOT NULL,
	"order_id" text,
	"workshop_id" text NOT NULL,
	"proposed_quantity" integer NOT NULL,
	"accepted_quantity" integer DEFAULT 0 NOT NULL,
	"completed_units" integer DEFAULT 0 NOT NULL,
	"quality_check_units" integer DEFAULT 0 NOT NULL,
	"in_production_units" integer DEFAULT 0 NOT NULL,
	"unit_price_paise" integer NOT NULL,
	"counter_offer_price_paise" integer,
	"counter_offer_notes" text,
	"estimated_completion_date" text NOT NULL,
	"status" "allocation_status" DEFAULT 'PROPOSED' NOT NULL,
	"capacity_reserved" boolean DEFAULT false NOT NULL,
	"responded_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "order_items" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"product_id" text NOT NULL,
	"workshop_id" text NOT NULL,
	"product_name" text NOT NULL,
	"quantity" integer NOT NULL,
	"unit_price_paise" integer NOT NULL,
	"line_total_paise" integer NOT NULL,
	"passport_public_id" text
);
--> statement-breakpoint
CREATE TABLE "orders" (
	"id" text PRIMARY KEY NOT NULL,
	"order_number" text NOT NULL,
	"buyer_id" text NOT NULL,
	"wholesale_request_id" text,
	"order_type" text DEFAULT 'RETAIL' NOT NULL,
	"status" "order_status" DEFAULT 'REQUESTED' NOT NULL,
	"destination_country" text DEFAULT 'India' NOT NULL,
	"shipping_city" text DEFAULT 'Lucknow' NOT NULL,
	"currency_code" text DEFAULT 'INR' NOT NULL,
	"merchandise_subtotal_paise" integer NOT NULL,
	"shipping_estimate_paise" integer DEFAULT 0 NOT NULL,
	"taxes_note" text DEFAULT 'GST / destination customs calculated separately' NOT NULL,
	"total_paise" integer NOT NULL,
	"estimated_dispatch_date" text,
	"is_simulated_checkout" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "payments" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"amount_paise" integer NOT NULL,
	"currency_code" text DEFAULT 'INR' NOT NULL,
	"status" "payment_status" DEFAULT 'SIMULATED_PAID' NOT NULL,
	"provider" text DEFAULT 'DEMO_SIMULATED_CHECKOUT' NOT NULL,
	"reference_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_images" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"url" text NOT NULL,
	"alt_text" text NOT NULL,
	"caption" text,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_instances" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"workshop_id" text NOT NULL,
	"batch_code" text NOT NULL,
	"produced_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "product_variants" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"label" text NOT NULL,
	"sku" text NOT NULL,
	"price_delta_paise" integer DEFAULT 0 NOT NULL,
	"stock_quantity" integer DEFAULT 3 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "production_updates" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"order_allocation_id" text,
	"actor_user_id" text NOT NULL,
	"actor_name" text NOT NULL,
	"previous_stage" "order_status" NOT NULL,
	"new_stage" "order_status" NOT NULL,
	"units_completed_delta" integer DEFAULT 0 NOT NULL,
	"notes" text NOT NULL,
	"notes_hi" text,
	"evidence_reference" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"name_hi" text NOT NULL,
	"workshop_id" text NOT NULL,
	"artisan_id" text NOT NULL,
	"district_id" text NOT NULL,
	"craft_id" text NOT NULL,
	"materials" text NOT NULL,
	"dimensions" text NOT NULL,
	"retail_price_paise" integer NOT NULL,
	"wholesale_price_paise" integer NOT NULL,
	"minimum_order_qty" integer DEFAULT 10 NOT NULL,
	"wholesale_available" boolean DEFAULT true NOT NULL,
	"production_lead_days" integer DEFAULT 7 NOT NULL,
	"stock_quantity" integer DEFAULT 5 NOT NULL,
	"care_instructions" text NOT NULL,
	"story" text NOT NULL,
	"story_hi" text NOT NULL,
	"evidence_status" "trust_status" DEFAULT 'COOPERATIVE_REVIEWED' NOT NULL,
	"primary_image" text NOT NULL,
	"tags" text DEFAULT '' NOT NULL,
	"is_featured" boolean DEFAULT false NOT NULL,
	"is_published" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "profiles" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"organization_name" text,
	"country" text DEFAULT 'India' NOT NULL,
	"city" text,
	"preferred_currency" text DEFAULT 'INR' NOT NULL,
	"private_phone" text,
	"private_address" text,
	"bio" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "provenance_events" (
	"id" text PRIMARY KEY NOT NULL,
	"passport_id" text NOT NULL,
	"sequence_number" integer NOT NULL,
	"stage_code" text NOT NULL,
	"title" text NOT NULL,
	"title_hi" text NOT NULL,
	"description" text NOT NULL,
	"actor_user_id" text NOT NULL,
	"actor_name" text NOT NULL,
	"actor_role" text NOT NULL,
	"location_label" text NOT NULL,
	"evidence_reference" text,
	"is_correction" boolean DEFAULT false NOT NULL,
	"correction_of_event_id" text,
	"previous_hash" text NOT NULL,
	"event_hash" text NOT NULL,
	"signature" text NOT NULL,
	"occurred_at" timestamp with time zone NOT NULL,
	"recorded_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "qr_scan_events" (
	"id" text PRIMARY KEY NOT NULL,
	"public_id_queried" text NOT NULL,
	"passport_id" text,
	"outcome" text NOT NULL,
	"suspicious_report_note" text,
	"reporter_location" text,
	"scanned_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quote_items" (
	"id" text PRIMARY KEY NOT NULL,
	"quote_id" text NOT NULL,
	"workshop_id" text NOT NULL,
	"allocated_quantity" integer NOT NULL,
	"unit_price_paise" integer NOT NULL,
	"line_total_paise" integer NOT NULL,
	"estimated_completion_date" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quotes" (
	"id" text PRIMARY KEY NOT NULL,
	"wholesale_request_id" text NOT NULL,
	"issued_by_user_id" text NOT NULL,
	"merchandise_subtotal_paise" integer NOT NULL,
	"estimated_shipping_paise" integer DEFAULT 0 NOT NULL,
	"estimated_taxes_duties_note" text NOT NULL,
	"estimated_completion_date" text NOT NULL,
	"status" text DEFAULT 'DRAFT' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"token_hash" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "shipments" (
	"id" text PRIMARY KEY NOT NULL,
	"order_id" text NOT NULL,
	"carrier" text NOT NULL,
	"tracking_number" text NOT NULL,
	"destination_country" text NOT NULL,
	"status" "shipment_status" DEFAULT 'PREPARING' NOT NULL,
	"dispatched_at" timestamp with time zone,
	"estimated_arrival_date" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" "user_role" DEFAULT 'BUYER' NOT NULL,
	"preferred_locale" text DEFAULT 'en' NOT NULL,
	"is_demo_account" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "verification_requests" (
	"id" text PRIMARY KEY NOT NULL,
	"passport_id" text NOT NULL,
	"requested_by_user_id" text NOT NULL,
	"reviewed_by_user_id" text,
	"target_trust_status" "trust_status" NOT NULL,
	"status" "verification_status" DEFAULT 'PENDING' NOT NULL,
	"evidence_notes" text NOT NULL,
	"reviewer_notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"reviewed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "wholesale_requests" (
	"id" text PRIMARY KEY NOT NULL,
	"reference_code" text NOT NULL,
	"buyer_id" text NOT NULL,
	"buyer_organization" text NOT NULL,
	"destination_country" text DEFAULT 'United Kingdom' NOT NULL,
	"preferred_currency" text DEFAULT 'GBP' NOT NULL,
	"product_id" text,
	"district_id" text NOT NULL,
	"craft_id" text NOT NULL,
	"title" text NOT NULL,
	"material" text NOT NULL,
	"quality_tier" text DEFAULT 'PREMIUM' NOT NULL,
	"requested_quantity" integer NOT NULL,
	"delivery_window_days" integer NOT NULL,
	"target_delivery_date" text NOT NULL,
	"max_unit_budget_paise" integer NOT NULL,
	"notes" text,
	"status" "wholesale_status" DEFAULT 'REQUESTED' NOT NULL,
	"is_feasible" boolean DEFAULT false NOT NULL,
	"capacity_shortfall" integer DEFAULT 0 NOT NULL,
	"earliest_feasible_date" text,
	"allocation_explanation" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "wishlists" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"product_id" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workshop_capacity" (
	"id" text PRIMARY KEY NOT NULL,
	"workshop_id" text NOT NULL,
	"week_start_date" text NOT NULL,
	"total_units" integer NOT NULL,
	"committed_units" integer DEFAULT 0 NOT NULL,
	"eligible_production_days" integer DEFAULT 6 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workshop_members" (
	"id" text PRIMARY KEY NOT NULL,
	"workshop_id" text NOT NULL,
	"user_id" text NOT NULL,
	"role_in_workshop" text DEFAULT 'ARTISAN' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "workshops" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"name_hi" text NOT NULL,
	"district_id" text NOT NULL,
	"craft_id" text NOT NULL,
	"cooperative_id" text,
	"locality" text NOT NULL,
	"private_street_address" text,
	"private_phone" text,
	"weekly_capacity_units" integer DEFAULT 8 NOT NULL,
	"finishing_buffer_days" integer DEFAULT 2 NOT NULL,
	"quality_tier" text DEFAULT 'PREMIUM' NOT NULL,
	"supported_materials" text DEFAULT 'Cotton,Muslin,Georgette' NOT NULL,
	"base_wholesale_price_paise" integer DEFAULT 185000 NOT NULL,
	"verification_status" "trust_status" DEFAULT 'COOPERATIVE_REVIEWED' NOT NULL,
	"story" text NOT NULL,
	"is_demo_record" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "artisans" ADD CONSTRAINT "artisans_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "artisans" ADD CONSTRAINT "artisans_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "capacity_reservations" ADD CONSTRAINT "capacity_reservations_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "capacity_reservations" ADD CONSTRAINT "capacity_reservations_wholesale_request_id_wholesale_requests_id_fk" FOREIGN KEY ("wholesale_request_id") REFERENCES "public"."wholesale_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "craft_passports" ADD CONSTRAINT "craft_passports_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "craft_passports" ADD CONSTRAINT "craft_passports_product_instance_id_product_instances_id_fk" FOREIGN KEY ("product_instance_id") REFERENCES "public"."product_instances"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "craft_passports" ADD CONSTRAINT "craft_passports_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "craft_passports" ADD CONSTRAINT "craft_passports_artisan_id_artisans_id_fk" FOREIGN KEY ("artisan_id") REFERENCES "public"."artisans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "craft_passports" ADD CONSTRAINT "craft_passports_issuer_user_id_users_id_fk" FOREIGN KEY ("issuer_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crafts" ADD CONSTRAINT "crafts_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence_files" ADD CONSTRAINT "evidence_files_passport_id_craft_passports_id_fk" FOREIGN KEY ("passport_id") REFERENCES "public"."craft_passports"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence_files" ADD CONSTRAINT "evidence_files_provenance_event_id_provenance_events_id_fk" FOREIGN KEY ("provenance_event_id") REFERENCES "public"."provenance_events"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "evidence_files" ADD CONSTRAINT "evidence_files_uploaded_by_user_id_users_id_fk" FOREIGN KEY ("uploaded_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_allocations" ADD CONSTRAINT "order_allocations_wholesale_request_id_wholesale_requests_id_fk" FOREIGN KEY ("wholesale_request_id") REFERENCES "public"."wholesale_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_allocations" ADD CONSTRAINT "order_allocations_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_allocations" ADD CONSTRAINT "order_allocations_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_buyer_id_users_id_fk" FOREIGN KEY ("buyer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_wholesale_request_id_wholesale_requests_id_fk" FOREIGN KEY ("wholesale_request_id") REFERENCES "public"."wholesale_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payments" ADD CONSTRAINT "payments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_images" ADD CONSTRAINT "product_images_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_instances" ADD CONSTRAINT "product_instances_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_instances" ADD CONSTRAINT "product_instances_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "production_updates" ADD CONSTRAINT "production_updates_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "production_updates" ADD CONSTRAINT "production_updates_order_allocation_id_order_allocations_id_fk" FOREIGN KEY ("order_allocation_id") REFERENCES "public"."order_allocations"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "production_updates" ADD CONSTRAINT "production_updates_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_artisan_id_artisans_id_fk" FOREIGN KEY ("artisan_id") REFERENCES "public"."artisans"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_craft_id_crafts_id_fk" FOREIGN KEY ("craft_id") REFERENCES "public"."crafts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "profiles" ADD CONSTRAINT "profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "provenance_events" ADD CONSTRAINT "provenance_events_passport_id_craft_passports_id_fk" FOREIGN KEY ("passport_id") REFERENCES "public"."craft_passports"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "provenance_events" ADD CONSTRAINT "provenance_events_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "qr_scan_events" ADD CONSTRAINT "qr_scan_events_passport_id_craft_passports_id_fk" FOREIGN KEY ("passport_id") REFERENCES "public"."craft_passports"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quote_items" ADD CONSTRAINT "quote_items_quote_id_quotes_id_fk" FOREIGN KEY ("quote_id") REFERENCES "public"."quotes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quote_items" ADD CONSTRAINT "quote_items_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_wholesale_request_id_wholesale_requests_id_fk" FOREIGN KEY ("wholesale_request_id") REFERENCES "public"."wholesale_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_issued_by_user_id_users_id_fk" FOREIGN KEY ("issued_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "shipments" ADD CONSTRAINT "shipments_order_id_orders_id_fk" FOREIGN KEY ("order_id") REFERENCES "public"."orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "verification_requests" ADD CONSTRAINT "verification_requests_passport_id_craft_passports_id_fk" FOREIGN KEY ("passport_id") REFERENCES "public"."craft_passports"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "verification_requests" ADD CONSTRAINT "verification_requests_requested_by_user_id_users_id_fk" FOREIGN KEY ("requested_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "verification_requests" ADD CONSTRAINT "verification_requests_reviewed_by_user_id_users_id_fk" FOREIGN KEY ("reviewed_by_user_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wholesale_requests" ADD CONSTRAINT "wholesale_requests_buyer_id_users_id_fk" FOREIGN KEY ("buyer_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wholesale_requests" ADD CONSTRAINT "wholesale_requests_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wholesale_requests" ADD CONSTRAINT "wholesale_requests_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wholesale_requests" ADD CONSTRAINT "wholesale_requests_craft_id_crafts_id_fk" FOREIGN KEY ("craft_id") REFERENCES "public"."crafts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wishlists" ADD CONSTRAINT "wishlists_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "wishlists" ADD CONSTRAINT "wishlists_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workshop_capacity" ADD CONSTRAINT "workshop_capacity_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workshop_members" ADD CONSTRAINT "workshop_members_workshop_id_workshops_id_fk" FOREIGN KEY ("workshop_id") REFERENCES "public"."workshops"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workshop_members" ADD CONSTRAINT "workshop_members_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workshops" ADD CONSTRAINT "workshops_district_id_districts_id_fk" FOREIGN KEY ("district_id") REFERENCES "public"."districts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workshops" ADD CONSTRAINT "workshops_craft_id_crafts_id_fk" FOREIGN KEY ("craft_id") REFERENCES "public"."crafts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "workshops" ADD CONSTRAINT "workshops_cooperative_id_users_id_fk" FOREIGN KEY ("cooperative_id") REFERENCES "public"."users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "artisans_slug_unique" ON "artisans" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "artisans_user_idx" ON "artisans" USING btree ("user_id");--> statement-breakpoint
CREATE UNIQUE INDEX "cart_user_product_unique" ON "cart_items" USING btree ("user_id","product_id");--> statement-breakpoint
CREATE UNIQUE INDEX "craft_passports_public_id_unique" ON "craft_passports" USING btree ("public_id");--> statement-breakpoint
CREATE UNIQUE INDEX "crafts_slug_unique" ON "crafts" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "districts_slug_unique" ON "districts" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "products_slug_unique" ON "products" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "products_district_idx" ON "products" USING btree ("district_id");--> statement-breakpoint
CREATE INDEX "products_craft_idx" ON "products" USING btree ("craft_id");--> statement-breakpoint
CREATE INDEX "products_workshop_idx" ON "products" USING btree ("workshop_id");--> statement-breakpoint
CREATE UNIQUE INDEX "provenance_passport_seq_unique" ON "provenance_events" USING btree ("passport_id","sequence_number");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_unique" ON "users" USING btree ("email");--> statement-breakpoint
CREATE UNIQUE INDEX "wishlists_user_product_unique" ON "wishlists" USING btree ("user_id","product_id");--> statement-breakpoint
CREATE UNIQUE INDEX "workshop_capacity_week_unique" ON "workshop_capacity" USING btree ("workshop_id","week_start_date");--> statement-breakpoint
CREATE UNIQUE INDEX "workshops_slug_unique" ON "workshops" USING btree ("slug");