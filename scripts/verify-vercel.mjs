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

for (const asset of [
  "static/robots.txt",
  "static/sitemap.xml",
  "static/og-image.jpg",
  "static/favicon.svg",
  "static/favicon.ico",
]) {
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
  "portrait-cutout",
  "duset-hotels",
  "stayro",
  "dahab-hostel",
  "vingo-roll",
  "new-cetris",
  "almarsa-yacht",
]) {
  check(
    emittedAssets.some((name) => name.includes(image) && /\.(?:jpg|webp)$/.test(name)),
    `${image} asset was emitted`,
  );
}

for (const font of ["space-grotesk-latin", "cairo-arabic"]) {
  check(
    emittedAssets.some((name) => name.includes(font) && name.endsWith(".woff2")),
    `${font} subset was emitted`,
  );
}

if (existsSync(handler)) {
  const context = { waitUntil() {} };
  try {
    const module = await import(pathToFileURL(handler).href);

    const rootResponse = await module.default.fetch(new Request("https://example.com/"), context);
    check(
      [302, 307, 308].includes(rootResponse.status),
      "SSR function negotiates / to a locale URL",
    );
    check(
      String(rootResponse.headers.get("location") ?? "").endsWith("/en"),
      "default Accept-Language resolves to /en",
    );

    const arabicRoot = await module.default.fetch(
      new Request("https://example.com/", { headers: { "accept-language": "ar-EG,ar;q=0.9" } }),
      context,
    );
    check(
      String(arabicRoot.headers.get("location") ?? "").endsWith("/ar"),
      "Arabic Accept-Language resolves to /ar",
    );

    const english = await module.default.fetch(new Request("https://example.com/en"), context);
    const englishHtml = await english.text();
    check(english.status === 200, "SSR function returns 200 for /en");
    check(englishHtml.includes('<html lang="en" dir="ltr"'), "English sets lang and ltr");
    check(
      englishHtml.includes("We build the platforms people use"),
      "English copy is server-rendered",
    );
    // The wordmark was reworked in 9730b4a ("center two-tone hero wordmark"): it is now a
    // single viewport-scaled clamp with nowrap instead of a base size plus an sm: override.
    // The intent is unchanged - the wordmark must scale with the viewport, never clip - so
    // assert the shipped markup rather than the pre-rework class string.
    check(
      englishHtml.includes("hero-wordmark") &&
        englishHtml.includes("whitespace-nowrap") &&
        /text-\[clamp\([^\]]*vw[^\]]*\)\]/.test(englishHtml),
      "hero wordmark scales with the viewport and never clips",
    );
    check(
      !englishHtml.includes('class="block truncate">Mostafa Samir'),
      "header name is never truncated",
    );
    check(
      englishHtml.includes("M0,32 C240,12 480,12 720,32"),
      "wave divider uses a seamless two-period sine",
    );

    const arabic = await module.default.fetch(new Request("https://example.com/ar"), context);
    const arabicHtml = await arabic.text();
    check(arabic.status === 200, "SSR function returns 200 for /ar");
    check(arabicHtml.includes('<html lang="ar" dir="rtl"'), "Arabic sets lang and rtl");
    check(arabicHtml.includes("نبني المنصات اللي الناس"), "Arabic copy is server-rendered");
    check(arabicHtml.includes('hreflang="en"'), "hreflang alternates are present");
    check(arabicHtml.includes('property="og:image"'), "social preview metadata is present");
    check(
      arabicHtml.includes('aria-controls="mobile-navigation"'),
      "SSR function renders accessible markup",
    );
    check(!arabicHtml.includes("-translate-y-[130%]"), "header stays visible while scrolling");

    const missing = await module.default.fetch(
      new Request("https://example.com/ar/missing"),
      context,
    );
    const missingHtml = await missing.text();
    check(missing.status === 404, "unknown localized URL returns 404");
    check(missingHtml.includes('<html lang="ar" dir="rtl"'), "404 keeps the active locale and RTL");
    check(missingHtml.includes("notfound-digits"), "404 renders the animated compass scene");
    check(missingHtml.includes('aria-controls="mobile-navigation"'), "404 reuses the site header");
    check(missingHtml.includes("مواقع وبرمجيات للعقارات"), "404 reuses the site footer");
  } catch (error) {
    check(false, `SSR function serves localized routes locally: ${error.message}`);
  }
}

if (failures.length) {
  console.error(`\n${failures.length} Vercel verification failure(s).`);
  process.exit(1);
}

console.log("\nVercel output verification passed.");
