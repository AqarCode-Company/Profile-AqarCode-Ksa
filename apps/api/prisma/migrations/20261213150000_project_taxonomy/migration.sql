-- Expand only. Do not change stored rows while an old Prisma Client may still read them.
-- The new readers project old values onto the new taxonomy, including Al Marsa Yacht.
ALTER TYPE "ProjectCategory" ADD VALUE 'HOTELS';
ALTER TYPE "ProjectCategory" ADD VALUE 'TRAVEL';
ALTER TYPE "ProjectCategory" ADD VALUE 'REAL_ESTATE';
ALTER TYPE "ProjectCategory" ADD VALUE 'ACCESSORIES';
