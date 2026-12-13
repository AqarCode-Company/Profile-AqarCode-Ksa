-- Additive only: two nullable/defaulted columns on Project, and two new tables.
-- Nothing existing is rewritten, so an old client reading the table keeps working.

ALTER TABLE "Project" ADD COLUMN "version" TEXT NOT NULL DEFAULT 'v1';
ALTER TABLE "Project" ADD COLUMN "secondaryImage" TEXT;

CREATE TABLE "ProjectComponent" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "nameEn" TEXT NOT NULL,
    "nameAr" TEXT NOT NULL,
    "descriptionEn" TEXT NOT NULL,
    "descriptionAr" TEXT NOT NULL,
    "tech" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ProjectComponent_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "ProjectComponent_projectId_sortOrder_idx" ON "ProjectComponent"("projectId", "sortOrder");

CREATE TABLE "ProjectRelation" (
    "id" TEXT NOT NULL,
    "sourceId" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "labelAr" TEXT,
    "labelEn" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProjectRelation_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "ProjectRelation_sourceId_targetId_key" ON "ProjectRelation"("sourceId", "targetId");
CREATE INDEX "ProjectRelation_targetId_idx" ON "ProjectRelation"("targetId");

ALTER TABLE "ProjectComponent" ADD CONSTRAINT "ProjectComponent_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProjectRelation" ADD CONSTRAINT "ProjectRelation_sourceId_fkey" FOREIGN KEY ("sourceId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ProjectRelation" ADD CONSTRAINT "ProjectRelation_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
