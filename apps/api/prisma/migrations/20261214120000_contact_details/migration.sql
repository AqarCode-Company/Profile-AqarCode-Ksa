-- CreateTable
CREATE TABLE "ContactDetail" (
    "id" TEXT NOT NULL DEFAULT 'site',
    "status" "ContentStatus" NOT NULL DEFAULT 'DRAFT',
    "email" TEXT NOT NULL DEFAULT '',
    "phone" TEXT NOT NULL DEFAULT '',
    "phoneHref" TEXT NOT NULL DEFAULT '',
    "whatsappHref" TEXT NOT NULL DEFAULT '',
    "linkedinHref" TEXT NOT NULL DEFAULT '',
    "githubHref" TEXT NOT NULL DEFAULT '',
    "availabilityEn" TEXT NOT NULL DEFAULT '',
    "availabilityAr" TEXT NOT NULL DEFAULT '',
    "publishedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContactDetail_pkey" PRIMARY KEY ("id")
);
