CREATE TYPE "TenantStatus" AS ENUM ('ACTIVE', 'INACTIVE', 'ARCHIVED');
CREATE TYPE "TenancyStatus" AS ENUM ('UPCOMING', 'ACTIVE', 'ENDED', 'CANCELLED');
CREATE TYPE "RentFrequency" AS ENUM ('WEEKLY', 'FORTNIGHTLY', 'MONTHLY');
CREATE TYPE "RentChargeStatus" AS ENUM ('DUE', 'PART_PAID', 'PAID', 'WAIVED', 'VOID');
CREATE TYPE "MaintenanceRequestStatus" AS ENUM ('REPORTED', 'TRIAGE', 'APPROVED', 'REJECTED', 'CANCELLED', 'JOB_CREATED', 'COMPLETED');
CREATE TYPE "MaintenanceUrgency" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'EMERGENCY');
CREATE TYPE "ContractorStatus" AS ENUM ('INVITED', 'ACTIVE', 'SUSPENDED', 'INACTIVE');

CREATE TABLE "tenants" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "organisation_id" UUID NOT NULL,
  "first_name" TEXT NOT NULL,
  "last_name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT,
  "status" "TenantStatus" NOT NULL DEFAULT 'ACTIVE',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "tenants_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "tenants_organisation_id_email_key"
  ON "tenants"("organisation_id", "email");
CREATE INDEX "tenants_organisation_id_status_idx"
  ON "tenants"("organisation_id", "status");

CREATE TABLE "tenancies" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "organisation_id" UUID NOT NULL,
  "property_id" UUID NOT NULL,
  "unit_id" UUID,
  "status" "TenancyStatus" NOT NULL DEFAULT 'ACTIVE',
  "start_date" TIMESTAMP(3) NOT NULL,
  "end_date" TIMESTAMP(3),
  "rent_cents" INTEGER NOT NULL,
  "frequency" "RentFrequency" NOT NULL,
  "bond_cents" INTEGER NOT NULL DEFAULT 0,
  "agreement_url" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "tenancies_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "tenancy_tenants" (
  "tenancy_id" UUID NOT NULL,
  "tenant_id" UUID NOT NULL,
  "is_primary" BOOLEAN NOT NULL DEFAULT false,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "tenancy_tenants_pkey" PRIMARY KEY ("tenancy_id", "tenant_id")
);

CREATE TABLE "rent_charges" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "organisation_id" UUID NOT NULL,
  "tenancy_id" UUID NOT NULL,
  "due_date" TIMESTAMP(3) NOT NULL,
  "amount_cents" INTEGER NOT NULL,
  "paid_cents" INTEGER NOT NULL DEFAULT 0,
  "status" "RentChargeStatus" NOT NULL DEFAULT 'DUE',
  "description" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "rent_charges_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "maintenance_requests" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "organisation_id" UUID NOT NULL,
  "property_id" UUID NOT NULL,
  "unit_id" UUID,
  "tenant_id" UUID,
  "category" TEXT NOT NULL,
  "urgency" "MaintenanceUrgency" NOT NULL DEFAULT 'MEDIUM',
  "status" "MaintenanceRequestStatus" NOT NULL DEFAULT 'REPORTED',
  "description" TEXT NOT NULL,
  "access_notes" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "maintenance_requests_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "contractors" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "organisation_id" UUID NOT NULL,
  "business_name" TEXT NOT NULL,
  "contact_name" TEXT,
  "email" TEXT,
  "phone" TEXT,
  "nzbn" TEXT,
  "gst_registered" BOOLEAN NOT NULL DEFAULT false,
  "status" "ContractorStatus" NOT NULL DEFAULT 'INVITED',
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "contractors_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "property_documents" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "organisation_id" UUID NOT NULL,
  "property_id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "category" TEXT NOT NULL,
  "file_url" TEXT NOT NULL,
  "file_type" TEXT NOT NULL,
  "file_size" INTEGER NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "property_documents_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "tenancies_organisation_id_property_id_status_idx"
  ON "tenancies"("organisation_id", "property_id", "status");
CREATE INDEX "tenancies_organisation_id_unit_id_idx"
  ON "tenancies"("organisation_id", "unit_id");
CREATE INDEX "rent_charges_organisation_id_tenancy_id_due_date_idx"
  ON "rent_charges"("organisation_id", "tenancy_id", "due_date");
CREATE INDEX "rent_charges_organisation_id_status_idx"
  ON "rent_charges"("organisation_id", "status");
CREATE INDEX "maintenance_requests_organisation_id_property_id_status_idx"
  ON "maintenance_requests"("organisation_id", "property_id", "status");
CREATE INDEX "contractors_organisation_id_status_idx"
  ON "contractors"("organisation_id", "status");
CREATE INDEX "property_documents_organisation_id_property_id_idx"
  ON "property_documents"("organisation_id", "property_id");

ALTER TABLE "tenants"
  ADD CONSTRAINT "tenants_organisation_id_fkey"
  FOREIGN KEY ("organisation_id") REFERENCES "organisations"("id") ON DELETE CASCADE;

ALTER TABLE "tenancies"
  ADD CONSTRAINT "tenancies_property_id_fkey"
  FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE;
ALTER TABLE "tenancies"
  ADD CONSTRAINT "tenancies_unit_id_fkey"
  FOREIGN KEY ("unit_id") REFERENCES "units"("id") ON DELETE SET NULL;

ALTER TABLE "tenancy_tenants"
  ADD CONSTRAINT "tenancy_tenants_tenancy_id_fkey"
  FOREIGN KEY ("tenancy_id") REFERENCES "tenancies"("id") ON DELETE CASCADE;
ALTER TABLE "tenancy_tenants"
  ADD CONSTRAINT "tenancy_tenants_tenant_id_fkey"
  FOREIGN KEY ("tenant_id") REFERENCES "tenants"("id") ON DELETE CASCADE;

ALTER TABLE "rent_charges"
  ADD CONSTRAINT "rent_charges_tenancy_id_fkey"
  FOREIGN KEY ("tenancy_id") REFERENCES "tenancies"("id") ON DELETE CASCADE;

ALTER TABLE "maintenance_requests"
  ADD CONSTRAINT "maintenance_requests_property_id_fkey"
  FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE;

ALTER TABLE "contractors"
  ADD CONSTRAINT "contractors_organisation_id_fkey"
  FOREIGN KEY ("organisation_id") REFERENCES "organisations"("id") ON DELETE CASCADE;

ALTER TABLE "property_documents"
  ADD CONSTRAINT "property_documents_property_id_fkey"
  FOREIGN KEY ("property_id") REFERENCES "properties"("id") ON DELETE CASCADE;
