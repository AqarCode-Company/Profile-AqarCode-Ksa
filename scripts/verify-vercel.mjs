import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();
const output = join(root, ".vercel", "output");
const failures = [];

function check(condition, message) {
  if (condition) {
    console.log(`ok - ${message}`);
  } else {
    failures.push(message);
    console.error(`not ok - ${message}`);
  }
}

check(existsSync(output), ".vercel/output exists at the Vercel project root");
if (!existsSync(output)) process.exit(1);

const configPath = join(output, "config.json");
let config;
try {
  config = JSON.parse(readFileSync(configPath, "utf8"));
  check(config.version === 3, "Build Output API version is 3");
  check(
    config.routes?.some((route) => route.src === "/(.*)" && route.dest === "/__server"),
    "all unmatched routes are sent to the SSR function",
  );
  check(
    config.routes?.some((route) => route.handle === "filesystem"),
    "static files are served before the SSR function",
  );
} catch (error) {
  check(false, `config.json is valid JSON: ${error.message}`);
}

const handler = join(output, "functions", "__server.func", "index.mjs");
const runtimeConfig = join(output, "functions", "__server.func", ".vc-config.json");
check(existsSync(handler), "SSR function handler was emitted");
check(existsSync(runtimeConfig), "SSR function runtime config was emitted");

for (const asset of ["static/robots.txt", "static/favicon.svg", "static/favicon.ico"]) {
  check(existsSync(join(output, asset)), `${asset} was emitted`);
}

const staticDir = join(output, "static");
const emittedAssets = ["assets", "images"].flatMap((directory) => {
  const path = join(staticDir, directory);
  return existsSync(path) ? readdirSync(path) : [];
});
check(
  emittedAssets.some((name) => name.endsWith(".css")),
  "production CSS asset was emitted",
);
check(
  emittedAssets.some((name) => name.endsWith(".js")),
  "production client script was emitted",
);

for (const image of [
  "hero-estate",
  "portrait-cutout",
  "duset-hotels",
  "stayro",
  "dahab-hostel",
  "vingo-roll",
  "new-cetris",
  "almarsa-yacht",
]) {
  check(
    emittedAssets.some((name) => name.includes(image) && /\.(?:png|jpg|webp)$/.test(name)),
    `${image} asset was emitted`,
  );
}

if (existsSync(handler)) {
  try {
    const module = await import(pathToFileURL(handler).href);
    const response = await module.default.fetch(new Request("https://example.com/"), {
      waitUntil() {},
    });
    const html = await response.text();
    check(response.status === 200, "SSR function returns 200 for /");
    check(html.includes("Mostafa Samir"), "SSR function renders the portfolio title");
    check(
      html.includes('aria-controls="mobile-navigation"'),
      "SSR function renders accessible markup",
    );
  } catch (error) {
    check(false, `SSR function serves / locally: ${error.message}`);
  }
}

if (failures.length) {
  console.error(`\n${failures.length} Vercel verification failure(s).`);
  process.exit(1);
}

console.log("\nVercel output verification passed.");
