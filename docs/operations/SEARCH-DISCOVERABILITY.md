# Search discoverability verification

This runbook covers the live checks that source review cannot prove. It is for the production
host and its approved canonical domain; a successful sitemap response or valid JSON-LD does not
prove that a search engine indexed or selected a page.

## Current implementation reviewed on 2026-12-14

- The locale layout emits Organization and WebSite JSON-LD in Arabic and English.
- Public project metadata is generated from published records; pricing and service structured data
  are generated from the content rendered on their routes.
- Locale metadata and project metadata emit canonical URLs, reciprocal locale alternates and
  `x-default`.
- The sitemap is dynamic and includes localized public routes and currently published project
  slugs. The robots route points crawlers to `/sitemap.xml` and disallows localized admin paths.
- `apps/web-next/src/app/config/site.ts` currently sets `https://aqarcode.vercel.app` as
  `siteConfig.url`. Confirm that this is the approved permanent canonical host before submitting
  it to webmaster tools. Changing the host requires updating the config and checking redirects,
  metadata, robots, sitemap and structured data together.

## Before launch

1. Confirm the production domain with the domain owner. Verify HTTP and HTTPS behavior, the
   preferred host (www or apex), and redirects from all other variants to one canonical host.
2. Open `/robots.txt` and `/sitemap.xml` on that host. Confirm both return successfully, the
   sitemap is parseable, and every listed URL uses the canonical host and returns a public page.
3. Check a representative sample: Arabic and English home, services, about, contact, each pricing
   plan, and published project details. Confirm status 200, a useful locale-specific title and
   description, self-canonical, reciprocal locale alternates, and no accidental `noindex`.
4. On project detail routes, compare title, summary, image, canonical URL and JSON-LD with the
   visible published project record. Confirm drafts and admin URLs do not appear in the sitemap.
5. Inspect rendered HTML (not only React source) for JSON-LD. Parse every JSON-LD block and check
   that entities agree with visible page content, use absolute canonical-host URLs and contain no
   unsupported ratings, awards, locations or guarantees.
6. Check that alternate language URLs resolve to equivalent translated content. A language
   annotation does not make missing or duplicate translations useful to visitors.

## Google Search Console

1. Verify an owner-controlled Domain property for the approved canonical domain. Store ownership
   credentials and DNS access in the owner's normal secret manager, never in this repository.
2. Submit `https://<approved-canonical-host>/sitemap.xml` in the Sitemaps report. Record the
   submission date, discovered URL count and any parsing or fetch errors.
3. Use URL Inspection on the locale roots, one page per public route family, and representative
   published project URLs. Check the live test for crawl access and rendered content, then compare
   Google's selected canonical with the intended canonical.
4. Review Page Indexing and Enhancements reports after Google has crawled the site. Track
   exclusions that are expected (admin and non-public content) separately from unexpected
   canonical, robots, server or soft-404 issues.
5. Recheck after deployment and allow recrawling. Sitemap submission and valid markup are signals,
   not guarantees of crawling, indexing, rich-result display or ranking.

## Bing Webmaster Tools

1. Verify the same approved canonical domain in Bing Webmaster Tools. Use site import from Google
   Search Console if available to the owner, or verify the property directly.
2. Submit the canonical `/sitemap.xml`, then review its processing status and discovered URLs.
3. Use URL Inspection on the same representative Arabic, English and project URLs. Check index,
   SEO and markup details, and use Live URL to see what Bingbot receives.
4. If the team later adds a CMS with frequent publish/unpublish events, assess IndexNow for those
   URL changes. Do not add an IndexNow key or endpoint until an owner-controlled secret and
   publishing integration are configured.

## SEO, AEO and GEO evidence

Record crawl errors, indexed URLs, impressions, clicks, query/page performance and observed
search-result appearance from the webmaster tools. For answer engines, record dated, reproducible
queries and cited URLs when a system actually cites the site. These observations describe the
tested queries and time period; they do not establish general visibility or guarantee future
citations. Keep improving the source pages with accurate, specific answers, clear authorship and
evidence-backed project details. Do not add schema or copy solely to target an AI result.

Google Search Central documents [sitemap submission](https://support.google.com/webmasters/answer/7451001?hl=en),
[localized page annotations](https://developers.google.com/search/docs/specialty/international/localized-versions),
and [structured-data policies](https://developers.google.com/search/docs/appearance/structured-data/sd-policies).
The [Rich Results Test](https://search.google.com/test/rich-results) checks supported result
features; it does not certify indexing or ranking.
Bing documents [sitemaps](https://www.bing.com/webmasters/help/sitemaps-3b5cf6ed),
[URL inspection](https://www.bing.com/webmasters/help/url-inspection-55a30305), and
[IndexNow](https://www.bing.com/indexnow).

## Evidence log

| Date (UTC) | Canonical host                    | Search Console | Bing         | Representative URLs / findings          | Owner   |
| ---------- | --------------------------------- | -------------- | ------------ | --------------------------------------- | ------- |
| Pending    | Pending domain-owner confirmation | Not verified   | Not verified | Live deployment checks not yet recorded | Pending |
