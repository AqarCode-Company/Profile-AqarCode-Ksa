# Bilingual copy: ownership and publishing rules

This records the agreed CMS scope for #83 and content ownership for #78. The route-by-route
inventory is in [`CONTENT-INVENTORY.md`](./CONTENT-INVENTORY.md). It is a target contract:
the CMS workflow and populated-record parity are not implemented or verified yet.

## Agreed scope

The owner chose to make the service catalogue, prices and plan descriptions, and all marketing
page copy editable in the dashboard. This includes page headings and paragraphs, service
descriptions and deliverables, plan features, FAQs, contact details, and marketing metadata.
Arabic and English are required together.

The CMS does not own interface/system labels (navigation controls, form errors, loading states,
button mechanics), which remain in version-controlled dictionaries. Legal terms, privacy,
refunds and policy text also remain code-owned until the owner explicitly approves a safe
publishing workflow for them.

## Approval and permissions

- Editors may prepare bilingual drafts and preview them.
- An editor may publish ordinary marketing copy only after both locales pass validation and the
  owner review recorded for that page/record.
- Any change to a price, currency, plan name, delivery commitment or legal/policy text requires
  explicit owner approval. The CMS must enforce this at publish time, not only hide a button.
- Publishing, unpublishing and approval decisions must be audited.
- No unsupported client, outcome, certification, award, location or guarantee claim may be
  introduced.

## Source-of-truth transition

The current code remains the production source until each CMS domain has been backfilled, reviewed
in both locales and connected to its public renderer. The CMS must not silently override only part
of a page while stale dictionary copy remains visible.

For each migrated route, use one authoritative published bilingual record for marketing fields.
Keep UI/system strings in dictionaries. Until the complete route is migrated, keep the existing
code source authoritative for that route. Do not edit a field in both sources. Do not close #83
until the route, dashboard preview, publish flow, audit trail and public render use the same
record without a deployment.

Projects, storyboard chapters and technology groups remain in their existing database-backed
workflows. Policy pages remain code-owned. FAQ entries are marketing content and belong in the
CMS once the bilingual FAQ workflow exists.

## Required CMS contract

- Every editable content entity carries complete English and Arabic fields, stable identity,
  ordering, and explicit draft/published state.
- Validation rejects missing locale values, drafting markers, overlong fields, unsafe or invalid
  media URLs, and malformed links before publish.
- Dashboard preview uses the same localized data and renderer as the public page.
- A successful publish or unpublish invalidates the affected public route and sitemap; it must
  not require a code deployment.
- The audit entry records actor, entity, action, publication status and approval for price or
  policy-sensitive content.
- Price edits are owner-approved and stored once, as typed numeric amount/currency/period values;
  formatted marketing copy must not duplicate a conflicting number.
- Public reads use a complete published record per route, with an explicit fallback until that
  route has finished migration.

## Bilingual review

Arabic and English are peers, not a source language and a later translation. Review both together
for meaning, terminology, claims and layout. Use [`GLOSSARY.md`](./GLOSSARY.md) for approved
terms. The existing dictionary parity checks continue to protect the code-owned UI strings; they
do not prove semantic translation quality or CMS record completeness.

## Still open

- Implement the models, contracts, API, dashboard forms, preview and publish permissions.
- Backfill and review current service, pricing, FAQ, contact and page marketing copy in both
  locales.
- Connect the public renderers and revalidation to the CMS, then compare dashboard preview with
  both public locales.
- Review existing database records and production behavior before closing #78 or #83.
