CREATE TYPE "PropertyType" AS ENUM (
  'HOUSE',
  'APARTMENT',
  'TOWNHOUSE',
  'UNIT',
  'COMMERCIAL',
  'OTHER'
);

CREATE TYPE "PropertyStatus" AS ENUM (
  'ACTIVE',
  'VACANT',
  'OCCUPIED',
  'ARCHIVED'
);

CREATE TABLE "properties" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "organisation_id" UUID NOT NULL,
  "created_by" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "address_line1" TEXT NOT NULL,
  "address_line2" TEXT,
  "suburb" TEXT NOT NULL,
  "city" TEXT NOT NULL,
  "postcode" TEXT NOT NULL,
  "property_type" "PropertyType" NOT NULL,
  "status" "PropertyStatus" NOT NULL DEFAULT 'ACTIVE',
  "description" TEXT,
  "bedrooms" INTEGER NOT NULL DEFAULT 0,
  "bathrooms" INTEGER NOT NULL DEFAULT 0,
  "parking_spaces" INTEGER NOT NULL DEFAULT 0,
  "features" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[],
  "owner_reference" TEXT,
  "weekly_rent_cents" INTEGER NOT NULL DEFAULT 0,
  "available_date" TIMESTAMP(3),
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  "archived_at" TIMESTAMP(3),
  CONSTRAINT "properties_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "units" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "property_id" UUID NOT NULL,
  "organisation_id" UUID NOT NULL,
  "name" TEXT NOT NULL,
  "description" TEXT,
  "status" "PropertyStatus" NOT NULL DEFAULT 'VACANT',
  "bedrooms" INTEGER NOT NULL DEFAULT 0,
  "bathrooms" INTEGER NOT NULL DEFAULT 0,
  "parking_spaces" INTEGER NOT NULL DEFAULT 0,
  "weekly_rent_cents" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "units_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "properties_organisation_id_status_idx"
  ON "properties"("organisation_id", "status");
CREATE INDEX "properties_organisation_id_suburb_idx"
  ON "properties"("organisation_id", "suburb");
CREATE INDEX "properties_organisation_id_property_type_idx"
  ON "properties"("organisation_id", "property_type");
CREATE INDEX "units_organisation_id_status_idx"
  ON "units"("organisation_id", "status");
CREATE INDEX "units_property_id_idx" ON "units"("property_id");

ALTER TABLE "properties"
  ADD CONSTRAINT "properties_organisation_id_fkey"
  FOREIGN KEY ("organisation_id") REFERENCES "organisations"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "properties"
  ADD CONSTRAINT "properties_created_by_fkey"
  FOREIGN KEY ("created_by") REFERENCES "users"("id")
  ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "units"
  ADD CONSTRAINT "units_property_id_fkey"
  FOREIGN KEY ("property_id") REFERENCES "properties"("id")
  ON DELETE CASCADE ON UPDATE CASCADE;
