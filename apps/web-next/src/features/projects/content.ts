"use client";

import type { Project } from "./types";

export const PAGE_SIZE = 4;

/** Screenshots are served straight from `public/images` — no build-time import needed. */
const screenshot = (file: string) => `/images/${file}`;

export const projects: readonly Project[] = [
  {
    id: "duset-hotels",
    category: "hospitality",
    image: screenshot("duset-hotels.webp"),
    ref: "CASE–01",
    stack: ["Vue"],
    demoUrl: "https://duset-hotels.vercel.app/",
  },
  {
    id: "stayro",
    category: "hospitality",
    image: screenshot("stayro.webp"),
    ref: "CASE–02",
    stack: ["Next.js"],
    demoUrl: "https://stayro-app.vercel.app/",
  },
  {
    id: "dahab-hostel",
    category: "hospitality",
    image: screenshot("dahab-hostel.webp"),
    ref: "CASE–03",
    stack: ["Next.js", "Express", "PostgreSQL", "Prisma"],
    demoUrl: "https://dahab-hostel.vercel.app/en",
  },
  {
    id: "vingo-roll",
    category: "marketplaces",
    image: screenshot("vingo-roll.webp"),
    ref: "CASE–04",
    stack: ["Next.js", "ASP.NET", "PostgreSQL"],
    demoUrl: "https://vingo-roll.vercel.app/",
  },
  {
    id: "new-cetris",
    category: "services",
    image: screenshot("new-cetris.webp"),
    ref: "CASE–05",
    stack: ["Next.js", "Angular"],
    demoUrl: "https://new-cetris.vercel.app/",
  },
  {
    id: "almarsa-yacht",
    category: "hospitality",
    image: screenshot("almarsa-yacht.webp"),
    ref: "CASE–06",
    stack: [],
    demoUrl: "https://almarsa-app.vercel.app/",
  },
];
