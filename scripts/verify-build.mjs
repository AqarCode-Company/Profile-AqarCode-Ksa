import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

const appDir = join(process.cwd(), "apps", "web");
const outputDir = join(appDir, ".output");
const publicDir = join(outputDir, "public");
const serverDir = join(outputDir, "server");

const failures = [];

function check(condition, message) {
  if (condition) {
    console.log(`ok - ${message}`);
  } else {
    failures.push(message);
    console.error(`not ok - ${message}`);
  }
}

function walk(directory) {
  if (!existsSync(directory)) return [];
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

if (!existsSync(outputDir)) {
  console.error("Build output missing. Run `bun run build` first.");
  process.exit(1);
}

const publicFiles = walk(publicDir);
const serverFiles = walk(serverDir);
const publicText = publicFiles
  .filter((path) => /\.(?:css|js|html|txt)$/.test(path))
  .map((path) => readFileSync(path, "utf8"))
  .join("\n");
const serverText = serverFiles
  .filter((path) => /\.(?:mjs|js|json)$/.test(path))
  .map((path) => readFileSync(path, "utf8"))
  .join("\n");

check(
  publicFiles.some((path) => path.endsWith(".css")),
  "production CSS asset was emitted",
);
check(
  publicFiles.some((path) => path.endsWith(".js")),
  "production client script was emitted",
);
check(publicText.includes("Mostafa"), "portfolio copy is present in emitted client assets");

const expectedImages = [
  "hero-estate",
  "portrait-cutout",
  "duset-hotels",
  "stayro",
  "dahab-hostel",
  "vingo-roll",
  "new-cetris",
  "almarsa-yacht",
];
for (const image of expectedImages) {
  check(
    publicFiles.some((path) => path.includes(image) && /\.(?:png|jpg|webp)$/.test(path)),
    `${image} asset was emitted`,
  );
}

check(serverText.includes("ssr"), "SSR service is registered in the server bundle");
check(
  serverText.includes("h3 swallowed SSR error"),
  "custom SSR error normalization is in the server bundle",
);
check(
  serverText.includes("This page didn't load"),
  "production error page is in the server bundle",
);

if (failures.length > 0) {
  console.error(`\n${failures.length} build verification check(s) failed.`);
  process.exit(1);
}

console.log("\nBuild artifact verification passed.");
