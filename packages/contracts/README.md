# `@ms-realestate/contracts`

Reserved boundary for the future typed API contract. **No implementation exists yet.**

When the ASP.NET Core API is built, this package is the only place where cross-application
request/response shapes should live:

- OpenAPI document exported from the API build.
- Generated TypeScript types and client used by `apps/web` and the future `apps/admin`.
- Versioned namespaces such as `v1.Property`, `v1.Brokerage`, and `v1.Telemetry`.
- ProblemDetails error envelope shared by all consumers.

Application code must not import from a future API or admin project directly, and neither
placeholder may be treated as an implemented service today. See
[`docs/architecture/future-api.md`](../../docs/architecture/future-api.md).
