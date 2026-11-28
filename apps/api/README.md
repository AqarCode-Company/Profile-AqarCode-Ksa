# `apps/api` — future ASP.NET Core API (placeholder)

**Status: documentation only. There is no API implementation, server, build, or test in this directory.**

This folder reserves the location for a future REST API with:

- ASP.NET Core / C# and .NET 8+.
- EF Core with Clean Architecture: Domain, Application, Infrastructure, API.
- URL versioning (`/api/v1/...`) and explicit request/response contracts.
- Multi-tenant data isolation and hierarchical RBAC.
- Typed OpenAPI contracts exported to `@ms-realestate/contracts`.

Do not add controllers, services, migrations, or fake endpoints here as part of this
migration. The complete blueprint is in
[`docs/architecture/future-api.md`](../../docs/architecture/future-api.md).
