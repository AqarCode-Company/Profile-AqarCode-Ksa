import { siteConfig } from "./site";

// Inferred object shapes stay compatible with TanStack Router's head API.
const canonicalMeta = [
  { property: "og:type", content: "website" },
  { name: "twitter:card", content: "summary_large_image" },
];

export function createDocumentMeta() {
  return [
    { charSet: "utf-8" },
    { name: "viewport", content: "width=device-width, initial-scale=1" },
    { name: "author", content: siteConfig.author },
    ...canonicalMeta,
  ];
}

export function createPageMeta() {
  return [
    { title: siteConfig.title },
    { name: "description", content: siteConfig.description },
    { property: "og:title", content: siteConfig.title },
    { property: "og:description", content: siteConfig.description },
    ...canonicalMeta,
  ];
}
