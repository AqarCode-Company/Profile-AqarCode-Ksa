# Public content inventory

Reviewed against the code on `main` at 2026-12-14. Service, plan/pricing and contact CMS entities exist, including scoped public draft preview. General page copy and FAQ CMS remain incomplete; production parity and populated-record editorial review are not verified.

## Routes

### `/[locale]`

- Visible content: hero, impact, project showcase, technology stack and shared page copy.
- Current sources: locale dictionaries for marketing copy; published project records and dashboard-managed technology groups.
- CMS status: page-level copy is not migrated. Implement the complete bilingual record and renderer before changing the source of truth.
- Review: inspect both locales with populated project and technology data; avoid stale duplicate copy.

### `/[locale]/about`

- Visible content: about story and storyboard timeline.
- Current sources: dictionaries for story copy and database storyboard chapters/project titles.
- CMS status: page marketing story remains in code; storyboard chapters remain database-managed.
- Review: confirm the published Arabic and English chapter fields as a pair.

### `/[locale]/services`

- Visible content: seven service descriptions, audience, process, deliverables and contact links.
- Current sources: published bilingual `ServiceCopy` records override code catalogue entries, with code fallback; page headings and surrounding marketing copy remain in dictionaries.
- CMS status: service records can be saved, previewed and published. The page-level marketing record is not implemented.
- Review: validate all seven services, URL schemes and factual claims.

### `/[locale]/projects` and `/[locale]/projects/[slug]`

- Visible content: project cards and case studies, media, technology, links and related navigation.
- Current sources: published project records localized by route locale; dictionaries supply shared labels and UI states.
- CMS status: project records are managed in the dashboard; unpublished or missing slugs return not found.
- Review: verify titles, summaries, URLs, media and structured data against the approved project source.

### `/[locale]/pricing`

- Route behavior: code-owned redirect to the plan detail route.
- CMS status: page-level heading and metadata remain code-owned.

### `/[locale]/pricing/[plan]`

- Visible content: plan title, description, included work, delivery estimate and price.
- Current sources: published bilingual `PlanCopy` records and typed prices override code values, with code fallback; page headings and metadata remain code-owned.
- CMS status: dashboard drafts use scoped public preview; publication validates both locales and recorded owner price approval.
- Review: treat plan names, prices and delivery commitments as commercial claims.

### `/[locale]/contact`

- Visible content: contact channels, form labels, guidance and submission states.
- Current sources: published `ContactDetail` fields override code defaults; labels/guidance remain code-owned and submissions use the existing database message workflow.
- CMS status: contact channels and availability are edited as one dashboard record.
- Review: confirm contact channels with the owner; do not put personal details in sample copy.

### `/[locale]/help/[policy]`

- Visible content: terms, privacy, refunds, cookies, support and FAQ pages.
- Current sources: help content file.
- CMS status: FAQ/marketing answers are planned for CMS; legal and policy copy remains code-owned unless the owner approves a workflow.
- Review: keep draft notices and open decisions until legal wording is approved.

## Shared rules

- English and Arabic are peer versions. CMS records carry both locales and publish them together.
- A database-managed field has one home; do not copy it into a static dictionary.
- Project/story/technology and other dynamic records need a populated-data review as well as source review.
- Dictionary parity checks catch missing UI keys, not semantic translation errors or unsupported claims.
- Scoped public preview code exists for persisted service, plan and contact records. Live preview parity requires deployment verification.

## Audit status

Verified from source: bilingual service/plan/contact records and validation, published-record readers with code fallback, existing project/storyboard/technology sources, scoped draft preview, sitemap filtering and policy draft notices. The broader page-copy and FAQ CMS target is approved but not implemented.

Needs populated or owner evidence review: every public project/story/technology record; media and external URLs; Arabic/English terminology; contact details; legal wording; and numeric claims (16 shipped builds, 300% query-throughput improvement, 1,000+ live endpoints). Do not change approved business facts without checking their source.
