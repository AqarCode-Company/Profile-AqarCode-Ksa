export const experience = {
  index: "04",
  eyebrow: "The road so far",
  title: "From freelance builds to enterprise property platforms",
  lede: "Two chapters, one throughline: make property data move fast without letting one tenant see another's.",
  years: "{years}+",
  yearsLabel: "Years in production",
  highlights: "What I shipped",
  roles: [
    {
      company: "WE3DS Company",
      role: "Senior Software Developer",
      period: "Jul 2024 — Present",
      place: "Cairo, Egypt",
      status: "Current",
      focus: "Enterprise property & brokerage platforms",
      stack: [".NET 8", "Clean Architecture", "SignalR", "Azure DevOps", "Redis"],
      points: [
        "Architected .NET 8 microservices with Clean Architecture and DDD behind enterprise listing and brokerage workflows.",
        "Moved the platform to multi-tenancy with secure data isolation and hierarchical role-based access.",
        "Built real-time telemetry and integration layers with SignalR across 1,000+ IoT endpoints.",
        "Automated CI/CD in Azure DevOps and TFS, shortening release cycles and protecting configuration baselines.",
        "Raised database throughput 300% through SQL tuning, indexing and Redis distributed caching.",
      ],
      metrics: [
        { value: "300%", label: "Query throughput" },
        { value: "1,000+", label: "Live endpoints" },
      ],
    },
    {
      company: "Self-employed",
      role: "Full Stack Developer (Freelance)",
      period: "Nov 2023 — Jul 2024",
      place: "Cairo, Egypt",
      status: "Contract",
      focus: "Listing frontends & API delivery",
      stack: ["Next.js", "React", ".NET Core", "Docker", "Stripe"],
      points: [
        "Delivered Next.js and React frontends for SEO-friendly property listings, backed by .NET Core APIs.",
        "Integrated payment, authentication and mapping APIs to extend what each platform could do.",
        "Containerized legacy services with Docker to make environments reproducible and cloud migration painless.",
      ],
      metrics: [
        { value: "12+", label: "Builds shipped" },
        { value: "<1s", label: "Listing load target" },
      ],
    },
  ],
};
