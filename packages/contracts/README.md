# `@ms-realestate/contracts`

The API contract both clients compile against: the public site (`apps/web-next`) and the
admin dashboard (`apps/admin`).

- `src/projects.ts` — the published project shape and the category vocabulary.
- `src/contact.ts` — the contact submission the endpoint accepts and why it rejects one.
- `src/admin.ts` — the admin roles and the signed-in identity the session resolves.

Rules:

- Only what two or more apps need lives here. One consumer means the type belongs in that app.
- The package holds types and constants, never database access, React components or framework code.
- Once the NestJS API owns these endpoints, `src/generated/` carries the client generated from its
  OpenAPI document and the hand-written shapes here are replaced by the generated ones.
