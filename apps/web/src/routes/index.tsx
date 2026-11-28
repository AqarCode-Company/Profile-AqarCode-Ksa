import { createFileRoute } from "@tanstack/react-router";

import { createPageMeta } from "@/app/config/seo";
import { HomePage } from "@/app/layouts/HomePage";

export const Route = createFileRoute("/")({
  head: () => ({ meta: createPageMeta() }),
  component: HomePage,
});
