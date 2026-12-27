# Working in this repository as an agent

This page is for automated contributors - Claude Code, other coding agents, and anyone pairing with one. It says how to enter the repository, which rules are not negotiable, and what counts as evidence.

## Start here

1. `CLAUDE.md` at the root: the stack, the commands, the boundaries, and the rules that fail CI.
2. `docs/README.md`: the index of everything else.
3. The skill for the work you are about to do.

## Skills

| Skill              | Use it for                                                                |
| ------------------ | ------------------------------------------------------------------------- |
| `api-resource`     | A controller, use case, Prisma access from the API, or the error contract |
| `admin-screen`     | A dashboard screen, server action, or API client call                     |
| `public-page`      | A public page, section, bilingual copy, metadata                          |
| `prisma-migration` | Schema changes, migrations, seeds                                         |
| `a11y-qa`          | Accessibility and responsive checks across viewport, input and locale     |
| `release-verify`   | Proving a deployment serves the code you think it does; the #76 cutover   |

Each skill states its order of work, its verification commands, and the pitfalls that have already cost time here. Read the one that matches the change before writing code, not after.

## The rules that are not negotiable

- **Own the workspace.** Behavior and its tests stay in the app or package that owns them. Apps never import each other's source.
- **Contracts cross boundaries.** A type two apps exchange lives in `packages/contracts`, and that package builds to `dist` before a compiled service imports it.
- **The use case owns the rule.** Controllers adapt HTTP; they do not hold business logic, transactions, or audit records.
- **Migrations are append-only.** Never edit an applied migration. The scratch-database workflow is what proves a migration, not your local machine.
- **No secrets anywhere.** Not in a tracked file, an example file, a test, a fixture, or a commit message.
- **Copy is reviewed in both languages.** Read `docs/content/COPY-GOVERNANCE.md` before changing public wording, and never invent a claim or a business fact.

## Evidence

CI is the source of truth for the checks it runs. It does not prove that Vercel serves the deployed revision, that the live CMS matches, or that a recovery objective is met.

So separate three things in every report and every PR description:

1. **What CI proved** - with the run.
2. **What you observed yourself** - with the URL, the command, and the response.
3. **What remains unverified** - named, not glossed.

"Should work" is not evidence. Neither is a deployment URL.

## Pull requests

Branch from the latest `main`, never rewrite published history, read the current file before patching it, run the checks for every affected workspace, and state the affected workspaces and any deployment limitation in the description.

## When something is missing

If a check needs a credential, a dashboard login, or a production property you do not have, say exactly what is missing and stop. Do not substitute a guess, and do not describe an unrun check as passed.
