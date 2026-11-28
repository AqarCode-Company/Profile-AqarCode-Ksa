# Future API blueprint (`apps/api`)

**Status: documentation only. No code exists in `apps/api`.**

This document records the planned shape of the REST API. It is a contract for a future
initiative, not an implemented service.

## Planned stack

- ASP.NET Core on .NET 8 or newer, written in C# 12+.
- EF Core with SQL Server/PostgreSQL providers and explicit migrations.
- Clean Architecture with four projects:

```text
Domain          entities, value objects, domain events, tenant identifiers
Application     use cases, CQRS handlers, validation, ports
Infrastructure  EF Core, message broker, cache, external CRM/ERP adapters
API             controllers, middleware, versioning, OpenAPI
```

- URL versioning (`/api/v1/properties`, `/api/v1/brokerages`, `/api/v1/telemetry`).
- ProblemDetails (`application/problem+json`) as the shared error envelope.
- Multi-tenancy enforced in query filters and authorization policies, never only in UI.
- Hierarchical RBAC for brokerage, branch, agent, and viewer roles.
- OpenAPI document exported at build time into `@ms-realestate/contracts`.

## Contract boundary

`packages/contracts` will hold generated TypeScript types and a typed client for consumers.
The web app must not reach into API internals. The future admin app must use the same
contracts. Breaking changes require a new API version.

## Web integration

`apps/web` currently renders static portfolio content and has no runtime API dependency.
When an API exists:

1. Add server-side data loaders that call the generated client.
2. Keep route files thin: loaders delegate to feature services.
3. Preserve SSR and the existing error page behavior for failed requests.
4. Add contract tests before enabling write operations.

## Explicit non-goals for this migration

- No controllers, endpoints, DTO classes, EF entities, or migrations.
- No fake health check or placeholder handler.
- No build/test script in `apps/api/package.json`.
- No changes to the frontend's data sources.
