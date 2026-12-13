export const expertise = {
  index: "02",
  eyebrow: "What I'm hired for",
  title: "Four problems I keep getting called in to solve",
  lede: "A property business rarely has one problem. It has slow search, scattered agent data, dashboards that lag behind the site, and a website that loses the lead before the form loads. I work across all four layers.",
  aside: "Architecture · Delivery · Performance",
  pillars: [
    {
      title: "Search that stays fast",
      body: "Faceted property search, geo filters, media pipelines and availability rules that hold up as inventory grows.",
      items: [
        ".NET 8 / ASP.NET Core Web API",
        "Microservices & Clean Architecture",
        "Redis caching, SQL indexing",
      ],
      metric: "300% faster queries",
    },
    {
      title: "Brokerage ops that don't leak",
      body: "Multi-tenant CRM, agent hierarchies, commission rules and ERP sync — with row-level isolation from day one.",
      items: ["Multi-tenancy & RBAC", "DDD, EF Core, LINQ", "CRM/ERP integration layers"],
      metric: "Zero tenant leaks",
    },
    {
      title: "Live building intelligence",
      body: "Real-time dashboards for smart buildings and site activity, pushed over SignalR and gRPC.",
      items: ["SignalR realtime", "IoT telemetry ingestion", "Angular dashboards"],
      metric: "1,000+ live endpoints",
    },
    {
      title: "Buyer-facing experiences",
      body: "SEO-first Next.js listing sites and PWAs tuned around Core Web Vitals and mobile conversion.",
      items: ["Next.js / React / Redux", "TypeScript & Tailwind CSS", "Playwright & Cypress"],
      metric: "Green web vitals",
    },
  ],
};
