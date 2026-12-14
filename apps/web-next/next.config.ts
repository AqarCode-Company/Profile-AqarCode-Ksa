import path from "node:path";

import type { NextConfig } from "next";

/**
 * `output: "standalone"` is set only when `NEXT_OUTPUT_STANDALONE=1`, which the container
 * build sets. Vercel builds its own output and does not need it, so leaving the flag unset
 * keeps the hosted deployment exactly as it was.
 */
const standalone = process.env["NEXT_OUTPUT_STANDALONE"] === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(standalone
    ? {
        output: "standalone" as const,
        // The workspace root, so the traced output carries the shared packages too.
        outputFileTracingRoot: path.join(__dirname, "../../"),
      }
    : {}),
};

export default nextConfig;
