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
