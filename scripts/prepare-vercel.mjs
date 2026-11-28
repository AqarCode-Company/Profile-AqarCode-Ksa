import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const source = join(root, "apps", "web", ".vercel", "output");
const destination = join(root, ".vercel", "output");

const required = [
  "config.json",
  "functions/__server.func/index.mjs",
  "functions/__server.func/.vc-config.json",
  "static/robots.txt",
];

for (const file of required) {
  if (!existsSync(join(source, file))) {
    console.error(
      `Vercel build output is missing ${file}. Run bun run --cwd apps/web build:vercel first.`,
    );
    process.exit(1);
  }
}

rmSync(destination, { recursive: true, force: true });
mkdirSync(join(root, ".vercel"), { recursive: true });
cpSync(source, destination, { recursive: true });

console.log("Prepared .vercel/output from apps/web for the Vercel Build Output API.");
