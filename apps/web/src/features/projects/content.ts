import type { Project } from "./types";

export const PAGE_SIZE = 4;

/** Screenshots are served straight from `public/images` — no build-time import needed. */
const screenshot = (file: string) => `/images/${file}`;

export const projects: readonly Project[] = [
  {
    title: "Duset Hotels",
    category: "Hospitality & Travel",
    image: screenshot("duset-hotels.png"),
    ref: "CASE–01",
    summary:
      "Hotel booking experience for Saudi travellers — rooms, rates and reservations in one clear B2C flow.",
    stack: ["Vue"],
    demoUrl: "https://duset-hotels.vercel.app/",
  },
  {
    title: "Stayro",
    category: "Hospitality & Travel",
    image: screenshot("stayro.png"),
    ref: "CASE–02",
    summary:
      "Digital booking platform connecting guests, property owners and hosts across B2C and B2B workflows.",
    stack: ["Next.js"],
    demoUrl: "https://stayro-app.vercel.app/",
  },
  {
    title: "Dahab Hostel",
    category: "Hospitality & Travel",
    image: screenshot("dahab-hostel.png"),
    ref: "CASE–03",
    summary:
      "Hostel accommodation and reservations platform for Egypt, delivered as a full-stack product.",
    stack: ["Next.js", "Express", "PostgreSQL", "Prisma"],
    demoUrl: "https://dahab-hostel.vercel.app/en",
  },
  {
    title: "Vingo Roll",
    category: "Marketplaces",
    image: screenshot("vingo-roll.png"),
    ref: "CASE–04",
    summary:
      "Furniture marketplace built end to end, from catalogue browsing through to order flow.",
    stack: ["Next.js", "ASP.NET", "PostgreSQL"],
    demoUrl: "https://vingo-roll.vercel.app/",
  },
  {
    title: "New Cetris",
    category: "Service Platforms",
    image: screenshot("new-cetris.png"),
    ref: "CASE–05",
    summary:
      "Cleaning-service platform with a product catalogue and a booking journey for customers.",
    stack: ["Next.js", "Angular"],
    demoUrl: "https://new-cetris.vercel.app/",
  },
  {
    title: "Al Marsa Yacht",
    category: "Hospitality & Travel",
    image: screenshot("almarsa-yacht.png"),
    ref: "CASE–06",
    summary: "Yacht booking experience with a focused enquiry and reservation flow.",
    stack: [],
    demoUrl: "https://almarsa-app.vercel.app/",
  },
];
