# Public content inventory

Reviewed against the route and data-loading code on `main` at 2026-12-14. This is a source-of-truth and workflow inventory, not editorial approval of every sentence. Dynamic records and the legal drafts still need a review against a populated deployment.

## Route inventory

| Public route (both `en` and `ar`) | Visible content | Source of truth | Editing and publish behavior | Review notes |
| --- | --- | --- | --- | --- |
| `/[locale]` | Hero, impact, project showcase, technology stack and shared page copy | Locale dictionaries for static copy; published project records for project cards; dashboard technology groups when present, then published project stacks, then a code fallback | Static copy changes in Git. Project and technology records are edited in the dashboard. Project listing uses published records. | Home output depends on database content; review both locales with populated project and technology data. Fallback paths are deliberate but should be checked for relevance. |
| `/[locale]/about` | About story and storyboard timeline | Locale dictionaries for the static story; published storyboard chapters and localized project titles from the database, with a checked-in frame fallback | Static copy changes in Git. Story chapters and linked project records are edited in the dashboard; only published chapters are shown. | The fallback is explicit in code. Confirm the published Arabic and English chapter fields as a pair. |
| `/[locale]/services` | Seven service descriptions, audience, process, deliverables and contact links | `src/features/services/catalog.ts` plus locale dictionary headings and page metadata | A code change updates both locales in Git. | Current audience and process blocks render on the page. Keep factual claims within the existing catalogue and approved evidence. |
| `/[locale]/projects` | Published project cards, filters and pagination | Published project records for titles, summaries, images, categories and stacks; locale dictionaries for headings, filters and empty/error states | Project records are managed in the dashboard; static interface copy changes in Git. | Check records in both languages, including image and demo URLs, before publishing. |
| `/[locale]/projects/[slug]` | Project case study, media, technology, links and related-project navigation | The published project record, localized by route locale; dictionaries supply shared labels and navigation | Dashboard-managed project content; unpublished or missing slugs return not found. | Metadata and structured data should use the same localized record fields shown in the page. Verify every external link against the approved project source. |
| `/[locale]/pricing` | Redirect to the current plan entry point | Route behavior is in code; plan names, descriptions and feature lists are in locale dictionaries | Code-owned route; copy changes in the matching dictionaries. | Do not introduce a second price value in localized copy. |
| `/[locale]/pricing/[plan]` | Plan title, description, included work, delivery estimate and price | Locale dictionaries for copy; `prices.ts` for prices, currencies and delivery days | A plan-copy change updates both dictionaries. Price changes update `planPrices` and require the owner's explicit approval. | Treat plan names and all price or delivery commitments as commercial claims; verify them before release. |
| `/[locale]/contact` | Contact channels, form labels, guidance and submission states | Locale dictionaries for copy; `siteConfig` for contact details; API/database for submitted messages | Copy and contact configuration change in Git. Messages are stored for authorized staff in the dashboard. | Verify email, phone and social links against the owner's current contact details. Do not include sensitive information in sample copy. |
| `/[locale]/help/[policy]` | Terms, privacy, refunds, cookies, support and FAQ pages | `features/help/content.ts`, with distinct English and Arabic records | Code-owned. Legal and policy wording requires explicit owner approval. | The current pages identify themselves as drafts and contain bracketed open decisions. Keep those notices until the owner approves final terms; do not describe them as final policies. |

## Shared rules

- Every public route is locale-prefixed. English and Arabic are peer versions; static content changes should update both dictionaries in one pull request.
- A database-managed field has one home: its dashboard record. Do not copy it into a static dictionary.
- Project and storyboard routes require a live-data review as well as a source review. A local build with no database cannot prove the content shown to visitors.
- The dictionary parity test checks missing keys, empty strings, drafting markers and placeholder parity. Keep it alongside type-checking; neither proves the Arabic and English copy mean the same thing.
- The API and contracts define field validation for database records. A passing form validation does not prove a URL works or a claim is approved.
- Dashboard previews should be compared with the public route in the same locale before publish. This inventory does not claim that live preview parity has been verified.

## Audit status

**Verified from source:** route-to-data ownership, bilingual service answer blocks, published-record filtering in project and storyboard loaders, explicit storyboard/technology fallbacks, pricing source separation, contact form storage, and draft notices on policy pages.

**Needs a populated preview or owner review:** every published project/story/technology record; URLs and media; Arabic/English meaning and terminology across the full site; contact details; final legal wording; exact dashboard-preview parity. Record reproducible findings separately before changing approved business facts.
