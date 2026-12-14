-- CreateEnum
CREATE TYPE "ContentPreviewType" AS ENUM ('SERVICE', 'PLAN', 'CONTACT_DETAILS');

-- CreateTable
CREATE TABLE "ContentPreviewToken" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "sessionTokenHash" TEXT,
    "contentType" "ContentPreviewType" NOT NULL,
    "contentId" TEXT NOT NULL,
    "adminUserId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "redeemedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContentPreviewToken_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ContentPreviewToken_tokenHash_key" ON "ContentPreviewToken"("tokenHash");

-- CreateIndex
CREATE UNIQUE INDEX "ContentPreviewToken_sessionTokenHash_key" ON "ContentPreviewToken"("sessionTokenHash");

-- CreateIndex
CREATE INDEX "ContentPreviewToken_expiresAt_idx" ON "ContentPreviewToken"("expiresAt");

-- CreateIndex
CREATE INDEX "ContentPreviewToken_contentType_contentId_idx" ON "ContentPreviewToken"("contentType", "contentId");

-- AddForeignKey
ALTER TABLE "ContentPreviewToken" ADD CONSTRAINT "ContentPreviewToken_adminUserId_fkey" FOREIGN KEY ("adminUserId") REFERENCES "AdminUser"("id") ON DELETE CASCADE ON UPDATE CASCADE;
