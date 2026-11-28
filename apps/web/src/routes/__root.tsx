import type { QueryClient } from "@tanstack/react-query";
import { Outlet, createRootRouteWithContext } from "@tanstack/react-router";

import { createDocumentMeta } from "@/app/config/seo";
import { ErrorPage } from "@/app/layouts/ErrorPage";
import { NotFoundPage } from "@/app/layouts/NotFoundPage";
import { RootShell } from "@/app/layouts/RootShell";
import { QueryProvider } from "@/app/providers/QueryProvider";

import appCss from "../styles/app.css?url";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: createDocumentMeta(),
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&display=swap",
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundPage,
  errorComponent: ErrorPage,
});

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  return (
    <QueryProvider client={queryClient}>
      {/* Nested routes render here; removing Outlet breaks child routes. */}
      <Outlet />
    </QueryProvider>
  );
}
