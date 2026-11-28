export interface Credential {
  readonly label: string;
  readonly value: string;
  readonly note: string;
}

export const credentials: readonly Credential[] = [
  {
    label: "Education",
    value: "B.Sc. Computer Science",
    note: "Higher Technological Institute (HTI), 2021",
  },
  {
    label: "Certification",
    value: "Microsoft Certified: Azure Fundamentals",
    note: "AZ-900",
  },
  {
    label: "Languages",
    value: "English · Arabic",
    note: "Professional · Native",
  },
  {
    label: "Working style",
    value: "Remote-first, async by default",
    note: "Tanta, Egypt · UTC+3",
  },
];

export const principles = [
  "Model the domain before the database",
  "Isolate tenants at the query, not the UI",
  "Cache what's read, index what's filtered",
  "Ship observability with the feature",
] as const;
