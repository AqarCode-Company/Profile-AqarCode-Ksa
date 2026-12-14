#!/usr/bin/env node
/**
 * Lists files that nothing appears to reference. It is an inventory, not a verdict: every
 * candidate still has to be checked against the Next.js conventions (a page, a layout, a
 * route handler and a metadata file are entry points even though nothing imports them), the
 * deployment config and the database seeds before anything is deleted.
 *
 *   node scripts/reference-inventory.mjs
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, extname, basename } from "node:path";

const ROOTS = ["apps/web-next/src", "apps/web-next/app", "apps/admin", "apps/api/src", "packages"];
const SKIP = new Set(["node_modules", ".next", "dist", ".git", "coverage"]);

/** Files Next.js reaches without an import. */
const ENTRY = new Set([
  "page.tsx",
  "layout.tsx",
  "route.ts",
  "not-found.tsx",
  "error.tsx",
  "global-error.tsx",
  "loading.tsx",
  "template.tsx",
  "default.tsx",
  "sitemap.ts",
  "robots.ts",
  "opengraph-image.tsx",
  "icon.tsx",
  "apple-icon.tsx",
  "middleware.ts",
  "instrumentation.ts",
]);

function walk(dir, out = []) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    if (SKIP.has(entry.name)) continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

const files = ROOTS.flatMap((root) => walk(root)).filter((file) =>
  [".ts", ".tsx", ".mjs", ".css"].includes(extname(file)),
);

// Every source file that could import something.
const sources = [
  ...walk("apps/web-next"),
  ...walk("apps/admin"),
  ...walk("apps/api"),
  ...walk("packages"),
  ...walk("scripts"),
]
  .filter((file) =>
    [".ts", ".tsx", ".mjs", ".js", ".json", ".yml", ".yaml", ".md"].includes(extname(file)),
  )
  .map((file) => ({ path: file, text: readFileSync(file, "utf8") }));

const unreferenced = [];
for (const file of files) {
  const name = basename(file);
  if (ENTRY.has(name)) continue;
  const withoutExt = file.replace(/\.(tsx?|mjs|css)$/, "");
  const alias = withoutExt.replace(/^apps\/web-next\/src\//, "@/").replace(/^apps\/admin\//, "@/");
  const bare = basename(withoutExt);

  const referenced = sources.some(({ path, text }) => {
    if (path === file) return false;
    return (
      text.includes(withoutExt) ||
      text.includes(alias) ||
      text.includes(`/${bare}"`) ||
      text.includes(`/${bare}'`) ||
      text.includes(`${bare}.css`) ||
      // A file re-exported by an index barrel is reached through the barrel.
      new RegExp(`from\\s+["'][^"']*${bare}["']`).test(text)
    );
  });

  if (!referenced) unreferenced.push(relative(".", file));
}

console.log(`${files.length} source files scanned, ${unreferenced.length} unreferenced`);
for (const file of unreferenced.sort()) console.log(file);
