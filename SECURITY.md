# Security policy

## Supported scope

The implemented application is `apps/web`. `apps/api` and `apps/admin` are documentation-only
placeholders and are not deployed services.

## Reporting a vulnerability

Please report suspected vulnerabilities privately through this repository's GitHub Security
Advisories "Report a vulnerability" flow. Do not open a public issue for an exploitable
vulnerability.

Include reproduction steps, affected route or package, and potential impact. You should
receive an acknowledgement after triage.

## Current assessment

See [`docs/security/SECURITY-RISK-ASSESSMENT.md`](docs/security/SECURITY-RISK-ASSESSMENT.md)
for verified advisories, protective controls, potential risks, and open technical debt.
Dependency advisories inherited during the migration are remediated and continuously checked by
`.github/workflows/security.yml`; any new finding is release-blocking.
