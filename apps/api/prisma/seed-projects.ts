import type { ProjectCategory } from "@prisma/client";

import type { seedCopy } from "./seed-copy-en";

/** Screenshots are served straight from `public/images` — no build-time import needed. */
const screenshot = (file: string) => `/images/${file}`;

export const projects: readonly {
  id: keyof typeof seedCopy;
  category: ProjectCategory;
  image: string;
  stack: readonly string[];
  demoUrl: string;
}[] = [
  {
    id: "duset-hotels",
    category: "HOTELS",
    image: screenshot("duset-hotels.webp"),
    stack: ["Vue"],
    demoUrl: "https://duset-hotels.vercel.app/",
  },
  {
    id: "stayro",
    category: "HOTELS",
    image: screenshot("stayro.webp"),
    stack: ["Next.js"],
    demoUrl: "https://stayro-app.vercel.app/",
  },
  {
    id: "dahab-hostel",
    category: "HOTELS",
    image: screenshot("dahab-hostel.webp"),
    stack: ["Next.js", "Express", "PostgreSQL", "Prisma"],
    demoUrl: "https://dahab-hostel.vercel.app/en",
  },
  {
    id: "vingo-roll",
    category: "ACCESSORIES",
    image: screenshot("vingo-roll.webp"),
    stack: ["Next.js", "ASP.NET", "PostgreSQL"],
    demoUrl: "https://vingo-roll.vercel.app/",
  },
  {
    id: "new-cetris",
    category: "SERVICES",
    image: screenshot("new-cetris.webp"),
    stack: ["Next.js", "Angular"],
    demoUrl: "https://new-cetris.vercel.app/",
  },
  {
    id: "almarsa-yacht",
    category: "TRAVEL",
    image: screenshot("almarsa-yacht.webp"),
    stack: [],
    demoUrl: "https://almarsa-app.vercel.app/",
  },
];
