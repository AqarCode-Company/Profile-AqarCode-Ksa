export interface ExpertisePillar {
  readonly title: string;
  readonly body: string;
  readonly items: readonly string[];
  readonly metric: string;
}

export const pillars: readonly ExpertisePillar[] = [
  {
    title: "Listing & search platforms",
    body: "Faceted property search, geo filters, media pipelines and availability logic that stay fast as inventory grows.",
    items: [
      ".NET 8 / ASP.NET Core Web API",
      "Microservices & Clean Architecture",
      "Redis caching, SQL tuning",
    ],
    metric: "300% faster queries",
  },
  {
    title: "Brokerage operations",
    body: "Multi-tenant CRM, agent hierarchies, commission rules and ERP sync with strict data isolation.",
    items: ["Multi-tenancy & RBAC", "DDD, EF Core, LINQ", "CRM/ERP integration layers"],
    metric: "Tenant-isolated by design",
  },
  {
    title: "Live property intelligence",
    body: "Real-time dashboards for smart buildings, site logistics and lead activity via SignalR and gRPC.",
    items: ["SignalR realtime", "IoT telemetry ingestion", "Angular data visualisation"],
    metric: "1,000+ live endpoints",
  },
  {
    title: "Home-buyer experiences",
    body: "SEO-first Next.js listing sites and PWAs engineered around web vitals and mobile conversion.",
    items: [
      "Next.js / React / Redux",
      "TypeScript & Tailwind CSS",
      "Playwright & Cypress coverage",
    ],
    metric: "Core Web Vitals green",
  },
];
