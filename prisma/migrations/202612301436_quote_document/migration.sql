ALTER TABLE "maintenance_quotes"
ADD COLUMN IF NOT EXISTS "quote_file_url" TEXT;

ALTER TABLE "maintenance_quotes"
ADD COLUMN IF NOT EXISTS "quote_file_storage_path" TEXT;

ALTER TABLE "maintenance_quotes"
ADD COLUMN IF NOT EXISTS "quote_file_name" TEXT;
