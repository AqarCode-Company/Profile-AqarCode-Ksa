import type { MetadataRoute } from "next";

import { siteConfig } from "@/app/config/site";
import { locales } from "@/i18n";

export const dynamic = "force-static";

/** Keep the removed dashboard URLs out of crawls while they resolve to the locale-aware 404. */
const adminPaths = locales.map((locale) => `/${locale}/admin`);

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "Googlebot", allow: "/", disallow: adminPaths },
      { userAgent: "Bingbot", allow: "/", disallow: adminPaths },
      { userAgent: "Twitterbot", allow: "/", disallow: adminPaths },
      { userAgent: "facebookexternalhit", allow: "/", disallow: adminPaths },
      { userAgent: "*", allow: "/", disallow: adminPaths },
    ],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: siteConfig.url,
  };
}
