-- The tech items carry an Arabic name as well as the English one, so the marks and the
-- tag wall read in the page's language instead of showing English inside Arabic copy.
ALTER TABLE "TechItem" ADD COLUMN "nameAr" TEXT;
