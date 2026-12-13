-- One new table for the About tab's storyboard. Additive only: nothing existing is touched,
-- so this is safe on the live database.

CREATE TABLE "StoryChapter" (
    "id" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "year" TEXT,
    "sectorEn" TEXT NOT NULL,
    "sectorAr" TEXT NOT NULL,
    "titleEn" TEXT NOT NULL,
    "titleAr" TEXT NOT NULL,
    "bodyEn" TEXT NOT NULL,
    "bodyAr" TEXT NOT NULL,
    "projects" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "stack" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "published" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StoryChapter_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "StoryChapter_slug_key" ON "StoryChapter"("slug");

CREATE INDEX "StoryChapter_published_sortOrder_idx" ON "StoryChapter"("published", "sortOrder");
