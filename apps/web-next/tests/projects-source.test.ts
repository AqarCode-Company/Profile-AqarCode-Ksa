import { afterEach, describe, expect, test } from "bun:test";

import type { PublicProject, PublicProjectDetail } from "@ms-realestate/contracts";

import {
  apiBaseUrl,
  detailFromApi,
  projectFromApi,
  projectsSource,
} from "../src/lib/projects-source";

const card: PublicProject = {
  slug: "duset-hotels",
  title: "Duset Hotels",
  summary: "Vue storefront for Saudi hotel bookings.",
  description: "The full story.",
  category: "hotels",
  stack: ["Vue 3", "NestJS"],
  coverImage: "/projects/duset.jpg",
  demoUrl: "https://duset.example",
  featured: true,
  version: "v3",
  secondaryImage: "/projects/duset-alt.jpg",
};

const detail: PublicProjectDetail = {
  ...card,
  components: [
    { name: "Booking flow", description: "Rooms, dates, confirmation.", tech: "Vue, Pinia" },
    { name: "Admin", description: "Staff screens.", tech: null },
  ],
  related: [
    {
      slug: "marseilia",
      title: "Marseilia",
      summary: "Delta resort.",
      coverImage: "/projects/marseilia.jpg",
      secondaryImage: null,
      version: "v2",
      label: "Same client",
    },
  ],
};

describe("the projects data source flag", () => {
  const original = process.env["PUBLIC_DATA_SOURCE"];

  afterEach(() => {
    if (original === undefined) delete process.env["PUBLIC_DATA_SOURCE"];
    else process.env["PUBLIC_DATA_SOURCE"] = original;
  });

  test("defaults to the direct read", () => {
    delete process.env["PUBLIC_DATA_SOURCE"];
    expect(projectsSource()).toBe("prisma");
  });

  test("only the exact value api switches it", () => {
    process.env["PUBLIC_DATA_SOURCE"] = "api";
    expect(projectsSource()).toBe("api");
    process.env["PUBLIC_DATA_SOURCE"] = "API";
    expect(projectsSource()).toBe("prisma");
    process.env["PUBLIC_DATA_SOURCE"] = "prisma";
    expect(projectsSource()).toBe("prisma");
  });

  test("the API origin loses its trailing slash", () => {
    const originalBase = process.env["API_BASE_URL"];
    process.env["API_BASE_URL"] = "https://aqarcode-api.vercel.app/";
    expect(apiBaseUrl()).toBe("https://aqarcode-api.vercel.app");
    delete process.env["API_BASE_URL"];
    expect(apiBaseUrl()).toBe("http://127.0.0.1:3002");
    if (originalBase !== undefined) process.env["API_BASE_URL"] = originalBase;
  });
});

describe("the API card in the shape the pages consume", () => {
  test("keeps the catalogue ref in order", () => {
    expect(projectFromApi(card, 0).ref).toBe("CASE–01");
    expect(projectFromApi(card, 11).ref).toBe("CASE–12");
  });

  test("carries every field the direct read carries", () => {
    expect(projectFromApi(card, 0)).toEqual({
      slug: "duset-hotels",
      title: "Duset Hotels",
      summary: "Vue storefront for Saudi hotel bookings.",
      category: "hotels",
      stack: ["Vue 3", "NestJS"],
      coverImage: "/projects/duset.jpg",
      demoUrl: "https://duset.example",
      featured: true,
      ref: "CASE–01",
      version: "v3",
      secondaryImage: "/projects/duset-alt.jpg",
    });
  });

  test("fills the fallbacks the cards rely on", () => {
    const { version: _version, ...withoutVersion } = card;
    const bare = projectFromApi({ ...withoutVersion, secondaryImage: null }, 1);
    expect(bare.version).toBe("v1");
    expect(bare.secondaryImage).toBeNull();
  });
});

describe("the API detail in the shape the page consumes", () => {
  test("splits the tech column the way the components render it", () => {
    expect(detailFromApi(detail).components).toEqual([
      { name: "Booking flow", description: "Rooms, dates, confirmation.", tech: ["Vue", "Pinia"] },
      { name: "Admin", description: "Staff screens.", tech: [] },
    ]);
  });

  test("keeps the description and the related entries", () => {
    const mapped = detailFromApi(detail);
    expect(mapped.description).toBe("The full story.");
    expect(mapped.related).toEqual([
      {
        slug: "marseilia",
        title: "Marseilia",
        summary: "Delta resort.",
        coverImage: "/projects/marseilia.jpg",
        secondaryImage: null,
        version: "v2",
        label: "Same client",
      },
    ]);
  });
});
