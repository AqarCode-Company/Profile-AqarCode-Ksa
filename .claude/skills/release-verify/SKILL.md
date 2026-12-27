---
name: release-verify
description: Verify that a deployment actually serves the code you think it does, or prepare the API cutover. Use before claiming a release is live, when checking the public site, API or dashboard on Vercel, and for issue #76.
---

# Verifying a release

CI proves the build. It does not prove the deployment. This skill is the difference.

## The rule

A deployment URL is not evidence. Evidence is a response from the deployed revision that only that revision could produce.

## What to check

1. **Which revision is serving.** Vercel reports the deployed commit for a project. If you cannot see it, say so rather than assuming `main` is live - this repository's connection has not been able to read the Vercel project's active deployment, its environment variables, or its runtime logs.
2. **The API is answering.** `/health` and the readiness path. A function invocation error is not a 404; say which one you saw.
3. **The behaviour you changed**, exercised on the deployed host, in both locales where it applies.
4. **CORS and cookies on the real host.** The dashboard session is `__Host-aq_admin_token`, which is host-scoped: it cannot be tested from a different origin.

## The cutover (#76)

The public site still uses direct Prisma reads for some routes. The cutover is: API parity for each route, a rollback that has been rehearsed, and evidence from the deployed host. Not before. Read `docs/architecture/API.md` and the issue before touching the routing.

## Reporting

State what you ran, against which URL, and what came back. Separate what CI proved from what you observed from what remains unverified. If a check needed something you did not have - a dashboard login, the Vercel project, a production credential - say that instead of substituting a guess.
