# Security policy

## Scope

The repository contains executable code in `apps/web-next`, `apps/admin` and `apps/api`. The duplicate admin actions in the public site have been removed; temporary public direct-database routes remain while issue #76's cutover is pending. Shared authorization contracts are in `packages/contracts`.

The current source review and deployment risks are in [THREAT-MODEL.md](THREAT-MODEL.md). Code review and green CI do not verify the production host.

## Reporting a vulnerability

Report suspected vulnerabilities privately through this repository's GitHub Security Advisories “Report a vulnerability” flow. Do not open a public issue for an exploitable vulnerability.

Include the affected route, file or package, reproduction steps, preconditions and potential impact. Do not include secrets or live personal data.

## Response

1. Triage scope and severity; separate verified behavior from a hypothesis.
2. Contain a deployed issue with the smallest safe host or code change.
3. Add regression coverage where practical and run the affected workspace checks.
4. Update [THREAT-MODEL.md](THREAT-MODEL.md) and the relevant operations document.
5. Coordinate disclosure after a fix is available.

Dependency checks run through `.github/workflows/security.yml` and `dependency-review.yml`. Passing scans do not replace runtime verification.

## Development expectations

- Never commit credentials, session tokens or production data.
- Keep error responses and logs free of secrets, bearer tokens, passwords and message content.
- Check proxy trust, CORS, cookies, origin validation, authorization and database privileges against the actual deployment before claiming production readiness.
