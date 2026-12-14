# Bilingual copy: who writes, who approves, what wins when the languages disagree

Decided for #78. It settles ownership. The route-by-route inventory is in
[`CONTENT-INVENTORY.md`](./CONTENT-INVENTORY.md), and the shared terms are in [`GLOSSARY.md`](./GLOSSARY.md).
Live-record review and exact preview parity remain open.

## The rule

**The team writes the marketing copy in both languages. The owner reviews and owns two things
only: prices, and legal terms.**

That is the whole approval model. A contributor - person or agent - does not need to ask before
writing Arabic or English marketing copy, and does not need approval to edit it, provided the
checks below pass and both languages land in the same change.

What the owner owns, and nobody edits without his word:

| Owner-owned                          | Where it lives                                 | Why                                       |
| ------------------------------------ | ---------------------------------------------- | ----------------------------------------- |
| Prices and plan names                | `planPrices` in `apps/web-next/src/app/config` | A wrong number is a commercial commitment |
| Legal terms, privacy and policy text | the policy routes' copy                        | It is his liability, not his marketing    |

Everything else - service descriptions, the about story, section headings, meta titles and
descriptions, empty states, button labels - is team-authored and team-reviewed.

## Where the source of truth lives

Two sources, split by what the content is, never the same field in both places:

| Content                                                           | Source of truth                                            | How it is edited                                                      | How it is reviewed                                     |
| ----------------------------------------------------------------- | ---------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------------------------------ |
| UI copy, navigation, section headings, marketing paragraphs, meta | `apps/web-next/src/i18n/dictionaries/en` and `/ar`, in git | A pull request that changes both locales                              | Code review, plus the parity tests below               |
| Projects, storyboard chapters, technology groups                  | the database                                               | The dashboard only - both `*En` and `*Ar` columns are required fields | The dashboard's own preview, plus review of the record |
| Prices, plan names                                                | `planPrices` in code                                       | A pull request                                                        | Owner's explicit approval                              |
| Legal and policy text                                             | the policy routes' copy                                    | A pull request                                                        | Owner's explicit approval                              |

The rule that follows from the table: **if a field is editable in the dashboard, it is not also
written into the dictionaries.** One field, one home.

## What "both languages" means

Arabic and English are peers. There is no "write it in English and translate later" state that
is allowed to sit on `main`:

- A change to a dictionary string changes both locales in the same pull request.
- A new dashboard record carries both languages, or it is not publishable.
- `apps/web-next/src/i18n/dictionaries/index.ts` types both locales as `Dictionary`, so a
  missing key is a compile error rather than a silent English fallback.
- `apps/web-next/tests/dictionary-parity.test.ts` catches what the type system cannot: an empty
  string, a leftover drafting marker (`TODO`, `lorem ipsum`, `placeholder`), a `{placeholder}`
  that exists in one language and not the other, and an Arabic dictionary that has quietly
  become a copy of the English one.

## When the two languages drift

Drift means the same field says different things in Arabic and English, or one of them is
missing. It is a bug, not a translation task, and it is fixed like a bug:

1. **Static copy:** the version-controlled dictionary is authoritative. If a rendered page
   disagrees with it, the page has a bug - the dictionary wins.
2. **Database content:** the dashboard record is authoritative, because that is where the
   owner's edits land. If a page shows something a record does not, the page is stale.
3. **A field in both places** is the root cause of most drift. Fix it by deleting one of them,
   not by syncing them.
4. Fix both languages in the same pull request. A one-language fix is how drift starts.

## What a reviewer checks

- Both locales present and saying the same thing, not a word-for-word translation of it.
- No placeholder, no template sentence, no unsupported claim about a client or a result.
- Prices and legal text untouched unless the owner approved that change.
- Terminology consistent with [`GLOSSARY.md`](./GLOSSARY.md).

## Still open on #78

- The populated Arabic and English records and their semantic consistency need a preview-deployment review.
- Existing-record publish readiness is not yet checked when an old project is published.
- Previews that show exactly what a visitor receives, rather than the dashboard's own summary.
- Editorial status for copy that needs the owner's confirmation before it goes live.
