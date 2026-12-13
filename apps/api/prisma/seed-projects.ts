import type { ProjectCategory } from "@prisma/client";

import type { seedCopy } from "./seed-copy-en";

/** Screenshots are served straight from `public/images` — no build-time import needed. */
const screenshot = (file: string) => `/images/${file}`;

/**
 * One row per project the studio ships.
 *
 * `demoUrl` is always the project's own live deployment, read from its repository, never
 * the repository itself. Copy and stack are written from that repository, so a card says
 * what the project actually is. Projects whose deployment is a preview say so in the copy.
 */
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
    stack: ["Vue", "NestJS", "Prisma"],
    demoUrl: "https://duset-hotels.vercel.app/",
  },
  {
    id: "stayro",
    category: "HOTELS",
    image: screenshot("stayro.webp"),
    stack: ["Next.js", "Express", "Supabase"],
    demoUrl: "https://stayro-app.vercel.app/",
  },
  {
    id: "dahab-hostel",
    category: "HOTELS",
    image: screenshot("dahab-hostel.webp"),
    stack: ["Next.js", "ASP.NET Core", "PostgreSQL"],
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
    stack: ["Next.js", "Tailwind CSS"],
    demoUrl: "https://new-cetris.vercel.app/",
  },
  {
    id: "almarsa-yacht",
    category: "SERVICES",
    image: screenshot("almarsa-yacht.webp"),
    stack: ["Angular", "Tailwind CSS"],
    demoUrl: "https://almarsa-app.vercel.app/",
  },
  {
    id: "italia-hotel-cairo",
    category: "HOTELS",
    image: screenshot("italia-hotel-cairo.webp"),
    stack: ["React", "TanStack Start", "Tailwind CSS", "Supabase"],
    demoUrl: "https://italia-hotel.vercel.app/",
  },
  {
    id: "al-goroob-tourism",
    category: "TRAVEL",
    image: screenshot("al-goroob-tourism.webp"),
    stack: ["React", "Vite", "Tailwind CSS", "Express", "Firebase"],
    demoUrl: "https://al-goroob-tourism.vercel.app/",
  },
  {
    id: "adnan-tours",
    category: "TRAVEL",
    image: screenshot("adnan-tours.webp"),
    stack: ["Next.js", "ASP.NET Core", "Tailwind CSS"],
    demoUrl: "https://adnan-tours-eg-full.vercel.app/",
  },
  {
    id: "awzan",
    category: "REAL_ESTATE",
    image: screenshot("awzan.webp"),
    stack: ["React", "Vite", "Tailwind CSS", "Express"],
    demoUrl: "https://awzan-preview.pages.dev/",
  },
  {
    id: "egyproperty",
    category: "REAL_ESTATE",
    image: screenshot("egyproperty.webp"),
    stack: ["Next.js", "ASP.NET Core", "PostgreSQL"],
    demoUrl: "https://egyproperty-eg.vercel.app/en",
  },
  {
    id: "marseilia-group",
    category: "REAL_ESTATE",
    image: screenshot("marseilia-group.webp"),
    stack: ["Angular", ".NET", "SQL Server"],
    demoUrl: "http://marseilia-gp.runasp.net/",
  },
  {
    id: "gammbaz",
    category: "ACCESSORIES",
    image: screenshot("gammbaz.webp"),
    stack: ["React", "Vite", "Tailwind CSS", "Express", "Firebase"],
    demoUrl: "https://preview.gammbaz-ecommerce-platform.pages.dev/",
  },
  {
    id: "beit-el-saad",
    category: "ACCESSORIES",
    image: screenshot("beit-el-saad.webp"),
    stack: ["React", "Vite", "Tailwind CSS", "Cloudflare", "Three.js"],
    demoUrl: "https://beit-el-saad-platform.pages.dev/",
  },
  {
    id: "sal7lyy",
    category: "SERVICES",
    image: screenshot("sal7lyy.webp"),
    stack: ["React", "Vite", "Tailwind CSS", "Express", "SQLite"],
    demoUrl: "https://sal7lyy-eg.vercel.app/",
  },
  {
    id: "stepinside",
    category: "SERVICES",
    image: screenshot("stepinside.webp"),
    stack: ["React", "Vite", "Tailwind CSS", "Three.js", "Express", "Prisma"],
    demoUrl: "https://stepinside-platform.vercel.app/",
  },
];
