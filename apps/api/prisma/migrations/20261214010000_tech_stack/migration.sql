-- Two new tables only. Nothing existing is touched, so this is safe on the live database.

CREATE TABLE "TechGroup" (
    "id" TEXT NOT NULL,
    "titleAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "descriptionAr" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TechGroup_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "TechGroup_sortOrder_idx" ON "TechGroup"("sortOrder");

CREATE TABLE "TechItem" (
    "id" TEXT NOT NULL,
    "groupId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "iconKey" TEXT,
    "isOther" BOOLEAN NOT NULL DEFAULT false,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TechItem_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "TechItem_groupId_sortOrder_idx" ON "TechItem"("groupId", "sortOrder");

ALTER TABLE "TechItem" ADD CONSTRAINT "TechItem_groupId_fkey" FOREIGN KEY ("groupId") REFERENCES "TechGroup"("id") ON DELETE CASCADE ON UPDATE CASCADE;
