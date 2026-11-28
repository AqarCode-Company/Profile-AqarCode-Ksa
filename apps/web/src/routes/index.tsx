import { createFileRoute, redirect } from "@tanstack/react-router";

import { detectInitialLocale } from "@/i18n/detect.functions";

/** `/` is a negotiation-only entry point; content always lives at `/en` or `/ar`. */
export const Route = createFileRoute("/")({
  loader: async () => {
    const locale = await detectInitialLocale();
    throw redirect({ to: "/$locale", params: { locale }, replace: true });
  },
});
