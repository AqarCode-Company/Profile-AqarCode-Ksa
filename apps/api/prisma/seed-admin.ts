/**
 * Creates or updates the first admin account from the environment.
 *
 * Run with: bun prisma/seed-admin.ts
 * Needs ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD; both live in the vault and in the
 * platform environment, never in the repository.
 */
import { PrismaClient } from "@prisma/client";

import { hashPassword } from "../src/admin/auth.service";

const prisma = new PrismaClient();

async function main() {
  const email = process.env["ADMIN_SEED_EMAIL"]?.trim().toLowerCase();
  const password = process.env["ADMIN_SEED_PASSWORD"];
  const name = process.env["ADMIN_SEED_NAME"]?.trim() || "AqarCode Admin";

  if (!email || !password) {
    throw new Error("ADMIN_SEED_EMAIL and ADMIN_SEED_PASSWORD are required");
  }
  if (password.length < 12) {
    throw new Error("ADMIN_SEED_PASSWORD must be at least 12 characters");
  }

  const passwordHash = await hashPassword(password);

  const admin = await prisma.adminUser.upsert({
    where: { email },
    create: { email, name, passwordHash, role: "OWNER" },
    update: { name, passwordHash },
  });

  console.log(`admin ready: ${admin.email} (${admin.role})`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
