export interface HeroStat {
  readonly value: string;
  readonly label: string;
  readonly body: string;
}

export const heroStats: readonly HeroStat[] = [
  {
    value: "4+",
    label: "Years",
    body: "Shipping property platforms, brokerage portals and PropTech systems.",
  },
  {
    value: "30+",
    label: "Projects",
    body: "Listing, CRM and real-time property products delivered end to end.",
  },
];

export const wordmark = ["Mostafa", "Samir"] as const;
