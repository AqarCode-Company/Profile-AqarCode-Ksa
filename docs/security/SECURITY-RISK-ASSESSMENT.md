# Security Risk Assessment

**Assessment date:** 2026-11-28
**Scope:** migrated Bun workspace, with emphasis on `apps/web` runtime code and installed
dependencies. `apps/api` and `apps/admin` were reviewed only as documentation placeholders.
**Method:** static source review plus `bun audit --json` against the committed lockfile. No
dynamic exploitation or authenticated testing was performed. Reporting and response rules are in
[`SECURITY-POLICY.md`](SECURITY-POLICY.md).

## Executive summary

- **Verified dependency advisories:** 28 findings across 10 installed packages. Highest
  severity: critical. All were present in the pre-migration dependency set; the migration did
  not introduce them.
- **Verified application-level exploitable vulnerability:** none identified in this static
  review. No route accepts user-controlled HTML, query parameters, or request bodies, and
  there are no application server functions.
- **Verified protective controls:** CSRF middleware is explicitly configured, external links
  use `rel="noreferrer"`, the theme bootstrap script is a fixed literal, and no secrets or
  environment variables are consumed.
- **Overall status:** the structural migration is complete, but dependency remediation
  remains open. Review this document before any production release.

## Verified dependency vulnerabilities

These are advisories reported by `bun audit --json`, not hypothetical issues. Installed
versions were read from the migration lockfile.

| Package                       | Installed     | Advisory / severity                                                                                                                                 | Affected area                                   | Impact and reachability in this app                                                                     | Remediation                                                                    | Status |
| ----------------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------ |
| `@tanstack/react-start`       | 1.168.32      | GHSA-qx66-fv34-fjm8 — critical, reflected XSS in Start server-function responses                                                                    | `apps/web/package.json`, `bun.lock`, SSR bundle | Framework advisory; no application server functions found, so exploit path in this app is unverified    | Upgrade to `>=1.168.60`                                                        | Open   |
| `@tanstack/start-server-core` | 1.169.17      | GHSA-qx66-fv34-fjm8 — critical                                                                                                                      | Transitive Start server core                    | Same advisory; `bun audit fix` is blocked by current dependent ranges                                   | Upgrade framework family to a version using `>=1.169.39`, or reviewed override | Open   |
| `seroval`                     | 1.5.6         | GHSA-p6vx-979v-rg4c critical; GHSA-jp82-f5mq-hwhp, GHSA-97r2-qh9m-474h, GHSA-wp97-x4hv-qvhp, GHSA-7rv5-mrxv-xcr9 high; GHSA-9wx9-5pv9-3349 moderate | TanStack serialization runtime                  | Deserialization/DoS concerns; no attacker-controlled serialized payload sink identified in app code     | Upgrade to `>=1.6.10`                                                          | Open   |
| `vite`                        | 8.1.5         | GHSA-r825-w8mm-5pxw and GHSA-587h-7wmj-h5pm high; GHSA-rq7h-c2jc-7f22 and GHSA-698v-4r3x-3vcv moderate; GHSA-9jrq-w75r-8gcw low (dev server)        | `apps/web/vite.config.ts`, dev toolchain        | Affects local/dev server behavior, not the emitted static/SSR assets. Do not expose dev server publicly | Upgrade to `>=8.1.6`; keep dev bound to localhost                              | Open   |
| `zod`                         | 4.4.3         | GHSA-mrhx-c7xc-m3w5 — high, memory exhaustion on oversized constrained collections                                                                  | Transitive validation dependency                | No application validation schema currently processes untrusted input                                    | Upgrade to `>=4.6.6`                                                           | Open   |
| `brace-expansion`             | 1.1.16, 5.0.8 | GHSA-mh99-v99m-4gvg, GHSA-rgw5-rvv9-x895, GHSA-6j4f-fj2g-mc7p, GHSA-qhr7-859c-m2p7 high; GHSA-q2hr-2g5m-vwhr moderate                               | Build/lint transitive dependencies              | Development-time DoS only                                                                               | Upgrade to `1.1.21` / `5.0.12` lines                                           | Open   |
| `js-yaml`                     | 4.3.0         | GHSA-5p4m-2wfm-xmqj, GHSA-2883-xcg3-v3hh — high, CPU consumption                                                                                    | Tooling transitive dependency                   | Development/build-time only                                                                             | Upgrade to `>=4.3.2`                                                           | Open   |
| `nanoid`                      | 3.3.16        | GHSA-2v37-7h3g-55p8 — high, custom generator loop with zero size                                                                                    | Tooling transitive dependency                   | No application use of custom generators found                                                           | Upgrade to `>=3.3.18`                                                          | Open   |
| `source-map-js`               | 1.2.1         | GHSA-68fv-2mgg-jv7q — high, event-loop DoS via indexed sections                                                                                     | Build tooling transitive dependency             | Development/build-time only                                                                             | Upgrade to `>=1.2.2`                                                           | Open   |
| `minimatch`                   | 10.2.6        | GHSA-g3hv-75wg-m249 — moderate, globparts amplification DoS                                                                                         | ESLint/TypeScript tooling transitive dependency | Development-time only                                                                                   | Upgrade to `>=11.0.1`; currently blocked by `typescript-eslint` range          | Open   |

`bun audit fix --dry-run` reported that 26 of the 28 advisories can be resolved within
existing ranges; two remain blocked by dependent ranges. Dependency versions were deliberately
kept at the verified baseline during the structural migration to avoid coupling framework
changes with the workspace move. A dedicated dependency-upgrade change is the remediation
plan.

## Verified code-level controls

| Control                    | Evidence                                                                                                   | Result  |
| -------------------------- | ---------------------------------------------------------------------------------------------------------- | ------- |
| CSRF on server functions   | `apps/web/src/start.ts` explicitly registers `createCsrfMiddleware` filtered to `serverFn` handlers        | Present |
| Static error pages         | `apps/web/src/lib/error-page.ts` renders a fixed template; no captured input is interpolated               | Present |
| Global error capture       | `apps/web/src/lib/error-capture.ts` records stacks with a five-second TTL and preserves console output     | Present |
| Application error reporter | `apps/web/src/lib/error-reporting.ts` has no built-in third-party telemetry and tolerates a failing sink   | Present |
| External link handling     | `apps/web/src/features/contact/content.ts` supplies external URLs; rendered anchors use `rel="noreferrer"` | Present |
| Theme bootstrap            | `apps/web/src/app/config/theme.ts` uses a fixed script literal wrapped in `try/catch`                      | Present |
| Secrets and environment    | No environment variables are read by `apps/web`; `.env.example` confirms none are required                 | Present |
| Placeholder isolation      | `apps/api` and `apps/admin` contain only manifests and documentation                                       | Present |

## Potential risks (not verified vulnerabilities)

| Risk                                  | Severity                  | Affected files/components                                          | Why it is potential                                                                                        | Recommended remediation                                                                     | Status               |
| ------------------------------------- | ------------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- | -------------------- |
| Missing explicit CSP/security headers | Medium                    | `apps/web/vite.config.ts`, generated `.output/public/_headers`     | No application-authored header policy was found; platform defaults may vary                                | Add a reviewed CSP, `X-Content-Type-Options`, frame rules, and HSTS at the deployment layer | Potential / open     |
| External font stylesheet              | Low                       | `apps/web/src/routes/__root.tsx`                                   | Third-party CDN is contacted at runtime; no SRI is practical for rotating CSS                              | Self-host fonts or document the privacy/performance trade-off                               | Potential / open     |
| Error context may reach logs          | Medium                    | `apps/web/src/lib/error-reporting.ts`, `app/layouts/ErrorPage.tsx` | A host-registered sink receives route path, timestamp, and error context; no sink is configured by default | Define a redaction policy before registering any production sink                            | Potential / open     |
| No release audit gate                 | Medium                    | `.github/workflows/ci.yml`, `package.json`                         | CI checks code quality but does not fail on `bun audit`                                                    | Add a non-blocking audit report first, then a blocking gate after remediation               | Potential / open     |
| Future API tenant isolation           | High if implemented later | `apps/api` (docs only), `packages/contracts`                       | Placeholder documents require tenant scoping; no code exists to verify                                     | Enforce server-side query filters and authorization tests in the API initiative             | Deferred / docs only |
| Future admin authorization            | High if implemented later | `apps/admin` (docs only)                                           | Placeholder documents require RBAC; no UI exists to verify                                                 | Guard routes server-side and test role matrix in the admin initiative                       | Deferred / docs only |
| No browser-level security/E2E tests   | Low                       | `apps/web/tests`, `docs/quality/QA-STRATEGY.md`                    | Unit tests cover pure logic; no automated browser checks exist                                             | Add Playwright smoke and CSP checks when an API exists                                      | Potential / open     |

## Technical debt

| Item                                       | Impact                                                                         | Recommended action                                                  | Status                         |
| ------------------------------------------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------- | ------------------------------ |
| 28 open dependency advisories              | Critical/high advisories in framework and tooling packages                     | Dedicated upgrade PR, then re-run `bun audit` and all quality gates | Open                           |
| Two advisories blocked by dependent ranges | `start-server-core`, `minimatch` cannot be fixed by `bun audit fix` alone      | Review compatible framework/tooling versions or scoped overrides    | Open                           |
| Legacy footer portfolio anchor             | `footerNavigation[0].href` is `#projects` while the section id is `#portfolio` | Fix in an approved UI change with a regression test                 | Open (intentionally preserved) |
| No production telemetry sink               | Runtime errors are logged but not aggregated                                   | Register `registerErrorSink()` with an approved, redacting provider | Open                           |
| Generated route tree                       | Requires generator awareness for contributors                                  | Keep generated file ignored by lint/format; document in onboarding  | Managed                        |
| Reduced Radix primitive set                | Future generated primitives must be re-added deliberately                      | Generate from `components.json` only when a feature needs them      | Managed                        |
| `LICENSE` file                             | Repository usage terms were implicit                                           | Added MIT license with 2026 RealEstate-Global copyright holder      | Closed (MIT)                   |

## Conclusion

No application-level vulnerability was verified in the migrated source. The material security
debt is the inherited dependency advisory set and deployment-time hardening. Treat
`bun audit --json` results as release blockers until the upgrade initiative is completed.
