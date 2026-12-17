import path from "node:path";

import type { NextConfig } from "next";

/**
 * `output: "standalone"` is set only when `NEXT_OUTPUT_STANDALONE=1`, which the container
 * build sets. Vercel builds its own output and does not need it, so leaving the flag unset
 * keeps the hosted deployment exactly as it was.
 */
const standalone = process.env["NEXT_OUTPUT_STANDALONE"] === "1";

/**
 * The site sells the delivery kit's four tiers, so the plan routes are design, start,
 * dashboard and store. The four old plan routes stay reachable: they point at the pricing
 * section rather than at a tier that would be a different product.
 */
const legacyPlanRedirects = ["starter", "mid", "expanded", "custom"].map((plan) => ({
  source: "/:locale(en|ar)/pricing/" + plan,
  destination: "/:locale#pricing",
  permanent: true,
}));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async redirects() {
    return legacyPlanRedirects;
  },
  ...(standalone
    ? {
        output: "standalone" as const,
        // The workspace root, so the traced output carries the shared packages too.
        outputFileTracingRoot: path.join(__dirname, "../../"),
      }
    : {}),
};

export default nextConfig;
