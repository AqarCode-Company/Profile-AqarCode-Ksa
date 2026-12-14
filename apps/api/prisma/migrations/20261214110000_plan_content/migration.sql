-- The pricing table as content. No rows: the site falls back to its own plan copy and prices
-- for any plan without a PUBLISHED record.
CREATE TABLE "PlanCopy" (
    "id" TEXT NOT NULL,
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "nameEn" TEXT NOT NULL,
    "nameAr" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "descriptionAr" TEXT NOT NULL,
    "featuresEn" TEXT NOT NULL,
    "featuresAr" TEXT NOT NULL,
    "deliveryEn" TEXT NOT NULL,
    "deliveryAr" TEXT NOT NULL,
    "priceEgp" INTEGER NOT NULL DEFAULT 0,
    "priceSar" INTEGER NOT NULL DEFAULT 0,
    "priceUsd" INTEGER NOT NULL DEFAULT 0,
    "approvedPrices" TEXT,
    "approvedAt" TIMESTAMP(3),
    "approvedById" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlanCopy_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "PlanCopy_status_sortOrder_idx" ON "PlanCopy"("status", "sortOrder");
