export interface ImpactStat {
  readonly value: string;
  readonly unit: string;
  readonly label: string;
  readonly note: string;
}

export const impactStats: readonly ImpactStat[] = [
  {
    value: "4+",
    unit: "yrs",
    label: "Shipping real-estate platforms",
    note: "Listings, brokerage, smart buildings",
  },
  {
    value: "300",
    unit: "%",
    label: "Query throughput gained",
    note: "SQL tuning · indexing · Redis",
  },
  {
    value: "1,000",
    unit: "+",
    label: "IoT endpoints streamed live",
    note: "SignalR · sub-second push",
  },
  {
    value: "0",
    unit: "leaks",
    label: "Multi-tenant isolation record",
    note: "Row-level scoping · hierarchical RBAC",
  },
];

export const technologyMarquee = [
  ".NET 8",
  "Microservices",
  "Clean Architecture",
  "DDD",
  "SignalR",
  "gRPC",
  "Angular",
  "Next.js",
  "PostgreSQL",
  "SQL Server",
  "Redis",
  "Docker",
  "Kubernetes",
  "Azure DevOps",
] as const;
