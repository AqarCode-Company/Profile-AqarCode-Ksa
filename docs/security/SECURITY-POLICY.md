# Security policy

## Scope

The implemented, deployed application is `apps/web`. `apps/api` and `apps/admin` are
documentation-only placeholders and are not services. `packages/config` contains formatting
configuration, and `packages/contracts` documents a future API boundary; neither executes at
runtime.

Security work for this repository covers:

- the frontend runtime and SSR bundle in `apps/web`;
- the root workspace toolchain and lockfile;
- CI quality gates and build verification;
- repository access and dependency supply chain.

## Reporting a vulnerability

Report suspected vulnerabilities privately through the repository's GitHub Security Advisories
"Report a vulnerability" flow. Do not open a public issue for an exploitable vulnerability.

Include:

- affected route, file, package, or deployed URL;
- reproduction steps and preconditions;
- potential impact and suggested remediation if known.

Reports are triaged before any public disclosure. The reporter should receive an acknowledgement
and a status update when a fix is released. Coordinate disclosure so that users have time to
upgrade.

## Response expectations

1. **Triage** — confirm scope and severity; distinguish verified vulnerabilities from potential
   risks that need investigation.
2. **Contain** — for deployed issues, apply the fastest safe mitigation (configuration, routing,
   or feature flag) without breaking the portfolio.
3. **Fix and verify** — patch the root cause, add a regression test where practical, and run
   `bun run check` plus `bun install --frozen-lockfile`.
4. **Record** — update
   [`SECURITY-RISK-ASSESSMENT.md`](SECURITY-RISK-ASSESSMENT.md) with severity, affected files,
   impact, remediation, and status.
5. **Disclose** — publish an advisory and changelog entry after the fix is available.

## Development rules

- Never commit secrets, tokens, or `.dev.vars`; `.env.example` documents that no variables are
  required today.
- Keep error output safe: static production pages must not interpolate captured error text.
- Review any registered error sink against a redaction policy before enabling it in production.
- Treat dependency advisories as release blockers until reviewed and either remediated or
  explicitly accepted with rationale in the risk assessment.
- Do not expose the Vite dev server publicly; development-only advisories are bounded by
  localhost binding.
- Add a reviewed CSP, `X-Content-Type-Options`, frame rules, and HSTS at the deployment layer
  before production release.

## Current assessment

See [`SECURITY-RISK-ASSESSMENT.md`](SECURITY-RISK-ASSESSMENT.md) for the verified advisory and
remediation history, protective controls, potential risks, and open debt. The short public-facing
policy is also at
[`../../SECURITY.md`](../../SECURITY.md).
