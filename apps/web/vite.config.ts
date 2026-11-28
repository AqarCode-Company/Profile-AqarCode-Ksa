import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { defineConfig } from "vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";

export default defineConfig(({ mode }) => {
  // Vercel consumes Nitro's Build Output API (SSR function + static assets).
  // Every other target keeps the Cloudflare worker output. Select it with
  // `vite build --mode vercel` so the choice is explicit and platform-env
  // independent.
  const nitroPreset = mode === "vercel" ? "vercel" : "cloudflare-module";

  return {
    server: {
      port: 3000,
    },
    resolve: {
      tsconfigPaths: true,
    },
    plugins: [
      tailwindcss(),
      tanstackStart({
        srcDirectory: "src",
        // src/server.ts wraps the TanStack Start SSR entry with application-owned
        // error normalization. Keep this in sync if that file is ever renamed.
        server: { entry: "server" },
      }),
      viteReact(),
      nitro({ preset: nitroPreset }),
    ],
  };
});
