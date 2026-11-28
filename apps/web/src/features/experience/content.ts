export interface RoleMetric {
  readonly value: string;
  readonly label: string;
}

export interface ExperienceRole {
  readonly company: string;
  readonly role: string;
  readonly period: string;
  readonly place: string;
  readonly status: string;
  readonly focus: string;
  readonly stack: readonly string[];
  readonly points: readonly string[];
  readonly metrics: readonly RoleMetric[];
}

export const roles: readonly ExperienceRole[] = [
  {
    company: "WE3DS Company",
    role: "Senior Software Developer",
    period: "Jul 2024 — Present",
    place: "Tanta, Egypt",
    status: "Current",
    focus: "Enterprise property & brokerage platforms",
    stack: [".NET 8", "Clean Architecture", "SignalR", "Azure DevOps", "Redis"],
    points: [
      "Architected scalable .NET 8 microservices with Clean Architecture and DDD powering enterprise property listing and brokerage workflows.",
      "Led the move to multi-tenant architecture with secure data isolation and hierarchical role-based access control.",
      "Engineered real-time telemetry and integration layers with SignalR across 1,000+ IoT endpoints.",
      "Automated CI/CD with Azure DevOps and TFS, cutting deployment cycles and protecting configuration baselines.",
      "Raised database performance 300% via SQL tuning, indexing and Redis distributed caching.",
    ],
    metrics: [
      { value: "300%", label: "Query throughput" },
      { value: "1,000+", label: "Live endpoints" },
    ],
  },
  {
    company: "Self-Employed",
    role: "Full Stack Developer (Freelance)",
    period: "Nov 2023 — Jul 2024",
    place: "Cairo, Egypt",
    status: "Contract",
    focus: "Listing frontends & API delivery",
    stack: ["Next.js", "React", ".NET Core", "Docker", "Stripe"],
    points: [
      "Delivered end-to-end web apps with Next.js and React for SEO-friendly property listing frontends, backed by .NET Core APIs.",
      "Integrated third-party payment, auth and mapping APIs to extend property platform capabilities.",
      "Containerized legacy services with Docker to streamline environments and cloud migration.",
    ],
    metrics: [
      { value: "12+", label: "Shipped builds" },
      { value: "<1s", label: "Listing load target" },
    ],
  },
];
