# Security policy

## Scope

This repository contains three executable applications: the public site in `apps/web-next`, the dashboard in `apps/admin`, and the NestJS API in `apps/api`. Shared request and permission contracts live in `packages/contracts`.

Application code and CI checks do not prove that the deployed services use the latest revision. Production security checks for TLS, environment variables, CORS origins, proxy headers, database access and session behavior remain part of the blocked cutover in [issue #76](https://github.com/AqarCode-Company/Profile-AqarCode-Ksa/issues/76). The current code-side risks are tracked in the [threat model](docs/security/THREAT-MODEL.md).

## Reporting a vulnerability

Report suspected vulnerabilities privately through this repository's GitHub Security Advisories “Report a vulnerability” flow. Do not open a public issue for an exploitable vulnerability.

Include reproduction steps, affected route or package, and potential impact. Do not include secrets or live personal data in a report.

## Response

Triage the issue, verify it against source or a safe deployment, apply the smallest safe fix, add a regression check where practical, and record remaining risk in the current threat model. Coordinate public disclosure after a fix is available.

GitHub Actions runs dependency and security checks on changes. A passing scan does not replace production configuration review or authenticated testing.
