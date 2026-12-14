-- The services catalogue as content. No rows are inserted: the site falls back to its own copy
-- for every service that has no PUBLISHED record, so this migration changes nothing visible.
CREATE TYPE "ContentStatus" AS ENUM ('DRAFT', 'PUBLISHED');

CREATE TABLE "ServiceCopy" (
    "id" TEXT NOT NULL,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "titleEn" TEXT NOT NULL,
    "titleAr" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "descriptionAr" TEXT NOT NULL,
    "audienceEn" TEXT NOT NULL,
    "audienceAr" TEXT NOT NULL,
    "processEn" TEXT NOT NULL,
    "processAr" TEXT NOT NULL,
    "deliverablesEn" TEXT NOT NULL,
    "deliverablesAr" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ServiceCopy_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ServiceCopy_status_sortOrder_idx" ON "ServiceCopy"("status", "sortOrder");
