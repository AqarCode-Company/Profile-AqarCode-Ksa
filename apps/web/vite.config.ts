import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import { defineConfig } from "vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";

export default defineConfig({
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
    nitro({ preset: "cloudflare-module" }),
  ],
});
