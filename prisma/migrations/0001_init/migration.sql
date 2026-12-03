-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateTable
CREATE TABLE "categories" (
    "id" SMALLINT NOT NULL,
    "slug" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "sort_order" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "categories_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "programs" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "slug" TEXT NOT NULL,
    "category_id" SMALLINT NOT NULL,
    "title" TEXT NOT NULL,
    "summary" TEXT,
    "about" TEXT,
    "goals" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "requirements" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "outputs" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "org" TEXT,
    "unit" TEXT,
    "funding_source" TEXT,
    "funding_detail" TEXT,
    "duration" TEXT,
    "channel" TEXT,
    "tkt_start" SMALLINT,
    "tkt_end" SMALLINT,
    "open_date" DATE,
    "close_date" DATE,
    "is_always_open" BOOLEAN NOT NULL DEFAULT false,
    "apply_url" TEXT,
    "guide_url" TEXT,
    "timeline" JSONB NOT NULL DEFAULT '[]',
    "is_published" BOOLEAN NOT NULL DEFAULT false,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status_override" TEXT,
    "schemes" JSONB NOT NULL DEFAULT '[]',

    CONSTRAINT "programs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "admins" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "email" TEXT NOT NULL,
    "password_hash" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "admins_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" TEXT NOT NULL,
    "admin_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMPTZ(6) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "categories_slug_key" ON "categories"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "programs_slug_key" ON "programs"("slug");

-- CreateIndex
CREATE INDEX "programs_category_sort_idx" ON "programs"("category_id", "sort_order");

-- CreateIndex
CREATE UNIQUE INDEX "admins_email_key" ON "admins"("email");

-- CreateIndex
CREATE INDEX "sessions_admin_id_idx" ON "sessions"("admin_id");

-- AddForeignKey
ALTER TABLE "programs" ADD CONSTRAINT "programs_category_id_fkey" FOREIGN KEY ("category_id") REFERENCES "categories"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_admin_id_fkey" FOREIGN KEY ("admin_id") REFERENCES "admins"("id") ON DELETE CASCADE ON UPDATE CASCADE;


-- =============================================================================
-- Ditulis manual (tidak bisa dinyatakan di schema.prisma). Dibawa dari skema Supabase
-- lama (supabase/migrations 0001–0004 di riwayat git). JANGAN dihapus di migrasi berikutnya.
-- =============================================================================

-- Kolom array tidak boleh NULL (Prisma selalu menganggap list wajib ada).
ALTER TABLE "programs"
  ALTER COLUMN "goals" SET NOT NULL,
  ALTER COLUMN "requirements" SET NOT NULL,
  ALTER COLUMN "outputs" SET NOT NULL;

ALTER TABLE "categories" ADD CONSTRAINT "categories_slug_check"
  CHECK (slug IN ('riset-hulu', 'riset-hilir', 'pengabdian', 'talenta-riset'));

ALTER TABLE "programs" ADD CONSTRAINT "programs_slug_format"
  CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$');

-- TKT: keduanya NULL (data lama yang belum dilengkapi) ATAU keduanya 1..9 dengan start <= end.
-- IS NOT NULL eksplisit diperlukan: CHECK yang bernilai NULL dianggap lulus oleh Postgres.
ALTER TABLE "programs" ADD CONSTRAINT "programs_tkt_range" CHECK (
  (tkt_start IS NULL AND tkt_end IS NULL)
  OR (
    tkt_start IS NOT NULL AND tkt_end IS NOT NULL
    AND tkt_start BETWEEN 1 AND 9
    AND tkt_end BETWEEN 1 AND 9
    AND tkt_start <= tkt_end
  )
);

ALTER TABLE "programs" ADD CONSTRAINT "programs_date_order"
  CHECK (open_date IS NULL OR close_date IS NULL OR close_date >= open_date);

ALTER TABLE "programs" ADD CONSTRAINT "programs_timeline_is_array"
  CHECK (jsonb_typeof(timeline) = 'array');

ALTER TABLE "programs" ADD CONSTRAINT "programs_schemes_is_array"
  CHECK (jsonb_typeof(schemes) = 'array');

ALTER TABLE "programs" ADD CONSTRAINT "programs_org_check"
  CHECK (org IN ('risbang', 'brin'));

ALTER TABLE "programs" ADD CONSTRAINT "programs_status_override_check"
  CHECK (status_override IN ('open', 'soon', 'closed'));

ALTER TABLE "admins" ADD CONSTRAINT "admins_email_lowercase"
  CHECK (email = lower(email));

-- updated_at diperbarui otomatis, kecuali bila UPDATE mengisinya sendiri (dipakai skrip impor
-- agar waktu dari data lama tetap utuh).
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF NEW.updated_at IS NOT DISTINCT FROM OLD.updated_at THEN
    NEW.updated_at := now();
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER programs_set_updated_at
  BEFORE UPDATE ON "programs"
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
