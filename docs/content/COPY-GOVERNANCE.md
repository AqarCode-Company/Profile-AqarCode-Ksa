# Bilingual copy: ownership and publishing rules

This records the agreed CMS scope for #83 and content ownership for #78. The route-to-source map is in [CONTENT-INVENTORY.md](./CONTENT-INVENTORY.md).

## Agreed scope

The owner chose to make the service catalogue, pricing and plan descriptions, and marketing page copy editable in the dashboard. The target includes page headings and paragraphs, service descriptions and deliverables, plan features, FAQs, contact details and marketing metadata. Arabic and English are required together.

The CMS currently has bilingual records and dashboard workflows for services, plans/pricing and contact details. Draft preview on the public renderer was implemented in PR #160. General page copy, FAQs and marketing metadata are not yet CMS entities; they remain in code until that work is implemented and backfilled.

Interface/system labels remain in version-controlled dictionaries. Legal terms, privacy, refunds and policy text remain code-owned until the owner approves a safe publishing workflow.

## Approval and permissions

- Editors may prepare bilingual drafts and preview them.
- Service and plan publication is validated server-side. Pricing requires owner approval; editors cannot publish pricing.
- Changes to prices, currency, plan names, delivery commitments or legal/policy text require explicit owner approval.
- Publishing, unpublishing and approval decisions must be audited.
- Do not introduce unsupported client, outcome, certification, award, location or guarantee claims.

## Source of truth

The public site reads selected CMS records from PostgreSQL and falls back to code when a record is absent or the database cannot be read. For migrated service, plan and contact fields, the CMS record is authoritative; do not duplicate its editable values in dictionaries.

Page-level marketing copy and FAQs have not moved to CMS. Keep their existing code source authoritative until the complete bilingual entity, form, validation, preview, publish flow, audit behavior and public renderer are delivered. Do not partially replace a route while leaving stale copy in another source.

Projects, storyboard chapters and technology groups keep their existing dashboard workflows. Policy pages remain code-owned. FAQ entries belong in CMS when the agreed workflow exists.

## Required CMS contract

- Each editable entity has Arabic and English fields, stable identity, ordering where needed, and explicit draft/published state.
- Validate required localized copy and URLs on the server before publish.
- Preview uses the same localized public renderer and only the selected record.
- Publish/unpublish updates the next public request and sitemap where relevant.
- Audit each mutation and price approval.
- Store prices as typed values; do not duplicate a conflicting amount in marketing copy.
- Keep an explicit code fallback until a route's CMS content is complete.

## Bilingual review

Arabic and English are peers. Review both together for meaning, terminology, claims and layout. Use [GLOSSARY.md](./GLOSSARY.md) for approved terms. Dictionary parity checks catch missing UI keys; they do not prove semantic accuracy or approve business claims.

## Still open

- Implement CMS entities for page headings, paragraphs, FAQs and marketing metadata.
- Backfill and review all selected content in both locales.
- Verify route-level source parity after production deployment.
- Resolve terminology and KSA-market claims awaiting owner decisions under #78.
- Keep #83 open until the remaining CMS scope and production behavior are verified.
