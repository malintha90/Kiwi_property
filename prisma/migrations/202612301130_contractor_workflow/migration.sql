CREATE TYPE "QuoteStatus" AS ENUM ('PENDING', 'ACCEPTED', 'REJECTED', 'WITHDRAWN');
CREATE TYPE "CompletionStatus" AS ENUM ('SUBMITTED', 'APPROVED', 'REJECTED');
CREATE TYPE "InvoiceStatus" AS ENUM ('DRAFT', 'SUBMITTED', 'APPROVED', 'PAID', 'VOID');
CREATE TYPE "NotificationType" AS ENUM ('QUOTE_RECEIVED', 'QUOTE_ACCEPTED', 'QUOTE_REJECTED', 'JOB_COMPLETION_SUBMITTED', 'JOB_COMPLETED', 'INVOICE_PAID');

CREATE TABLE "maintenance_quotes" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "maintenance_request_id" UUID NOT NULL,
  "contractor_organisation_id" UUID NOT NULL,
  "contractor_user_id" UUID NOT NULL,
  "amount_cents" INTEGER NOT NULL,
  "gst_cents" INTEGER NOT NULL DEFAULT 0,
  "description" TEXT NOT NULL,
  "estimated_start_at" TIMESTAMP(3),
  "estimated_duration" TEXT,
  "status" "QuoteStatus" NOT NULL DEFAULT 'PENDING',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "maintenance_quotes_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "maintenance_quotes_maintenance_request_id_contractor_organi_key"
  ON "maintenance_quotes"("maintenance_request_id", "contractor_organisation_id");
CREATE INDEX "maintenance_quotes_contractor_organisation_id_status_idx"
  ON "maintenance_quotes"("contractor_organisation_id", "status");
CREATE INDEX "maintenance_quotes_maintenance_request_id_status_idx"
  ON "maintenance_quotes"("maintenance_request_id", "status");

CREATE TABLE "maintenance_completions" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "maintenance_request_id" UUID NOT NULL,
  "quote_id" UUID NOT NULL,
  "contractor_organisation_id" UUID NOT NULL,
  "description" TEXT NOT NULL,
  "completed_at" TIMESTAMP(3) NOT NULL,
  "image_urls" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "invoice_file_url" TEXT,
  "invoice_number" TEXT,
  "status" "CompletionStatus" NOT NULL DEFAULT 'SUBMITTED',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "maintenance_completions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "maintenance_completions_maintenance_request_id_quote_id_key"
  ON "maintenance_completions"("maintenance_request_id", "quote_id");
CREATE INDEX "maintenance_completions_contractor_organisation_id_status_idx"
  ON "maintenance_completions"("contractor_organisation_id", "status");

CREATE TABLE "maintenance_invoices" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "maintenance_request_id" UUID NOT NULL,
  "quote_id" UUID NOT NULL,
  "landlord_organisation_id" UUID NOT NULL,
  "contractor_organisation_id" UUID NOT NULL,
  "invoice_number" TEXT NOT NULL,
  "invoice_file_url" TEXT,
  "line_items" JSONB NOT NULL DEFAULT '[]'::JSONB,
  "subtotal_cents" INTEGER NOT NULL,
  "gst_cents" INTEGER NOT NULL DEFAULT 0,
  "total_cents" INTEGER NOT NULL,
  "status" "InvoiceStatus" NOT NULL DEFAULT 'DRAFT',
  "receipt_url" TEXT,
  "paid_amount_cents" INTEGER NOT NULL DEFAULT 0,
  "paid_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "maintenance_invoices_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "maintenance_invoices_maintenance_request_id_quote_id_key"
  ON "maintenance_invoices"("maintenance_request_id", "quote_id");
CREATE INDEX "maintenance_invoices_landlord_organisation_id_status_idx"
  ON "maintenance_invoices"("landlord_organisation_id", "status");
CREATE INDEX "maintenance_invoices_contractor_organisation_id_status_idx"
  ON "maintenance_invoices"("contractor_organisation_id", "status");

CREATE TABLE "notifications" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "organisation_id" UUID NOT NULL,
  "recipient_user_id" UUID,
  "type" "NotificationType" NOT NULL,
  "title" TEXT NOT NULL,
  "message" TEXT NOT NULL,
  "link" TEXT,
  "read_at" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "notifications_organisation_id_read_at_created_at_idx"
  ON "notifications"("organisation_id", "read_at", "created_at");
CREATE INDEX "notifications_recipient_user_id_read_at_idx"
  ON "notifications"("recipient_user_id", "read_at");

ALTER TABLE "maintenance_quotes"
  ADD CONSTRAINT "maintenance_quotes_maintenance_request_id_fkey"
  FOREIGN KEY ("maintenance_request_id") REFERENCES "maintenance_requests"("id") ON DELETE CASCADE;
ALTER TABLE "maintenance_quotes"
  ADD CONSTRAINT "maintenance_quotes_contractor_organisation_id_fkey"
  FOREIGN KEY ("contractor_organisation_id") REFERENCES "organisations"("id") ON DELETE CASCADE;

ALTER TABLE "maintenance_completions"
  ADD CONSTRAINT "maintenance_completions_maintenance_request_id_fkey"
  FOREIGN KEY ("maintenance_request_id") REFERENCES "maintenance_requests"("id") ON DELETE CASCADE;
ALTER TABLE "maintenance_completions"
  ADD CONSTRAINT "maintenance_completions_quote_id_fkey"
  FOREIGN KEY ("quote_id") REFERENCES "maintenance_quotes"("id") ON DELETE CASCADE;

ALTER TABLE "maintenance_invoices"
  ADD CONSTRAINT "maintenance_invoices_maintenance_request_id_fkey"
  FOREIGN KEY ("maintenance_request_id") REFERENCES "maintenance_requests"("id") ON DELETE CASCADE;
ALTER TABLE "maintenance_invoices"
  ADD CONSTRAINT "maintenance_invoices_quote_id_fkey"
  FOREIGN KEY ("quote_id") REFERENCES "maintenance_quotes"("id") ON DELETE CASCADE;
ALTER TABLE "maintenance_invoices"
  ADD CONSTRAINT "maintenance_invoices_landlord_organisation_id_fkey"
  FOREIGN KEY ("landlord_organisation_id") REFERENCES "organisations"("id") ON DELETE CASCADE;
ALTER TABLE "maintenance_invoices"
  ADD CONSTRAINT "maintenance_invoices_contractor_organisation_id_fkey"
  FOREIGN KEY ("contractor_organisation_id") REFERENCES "organisations"("id") ON DELETE CASCADE;

ALTER TABLE "notifications"
  ADD CONSTRAINT "notifications_organisation_id_fkey"
  FOREIGN KEY ("organisation_id") REFERENCES "organisations"("id") ON DELETE CASCADE;
