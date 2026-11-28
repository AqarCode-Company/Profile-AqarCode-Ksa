# Future admin blueprint (`apps/admin`)

**Status: documentation only. No code exists in `apps/admin`.**

This document records the planned shape of the operations dashboard. It is not a scaffold or
a fake dashboard.

## Planned stack and structure

- Angular with TypeScript and standalone components.
- Feature-based layout, for example:

```text
src/app/
├── core/          auth, tenancy, interceptors, guards
├── layout/        shell, navigation, error pages
├── features/
│   ├── properties/
│   ├── leads/
│   ├── agents/
│   └── telemetry/
└── shared/        reusable presentational components
```

- Route-level authorization with RBAC guards mapped to the API's brokerage hierarchy.
- Signals/state scoped per feature; no cross-feature mutable global store by default.
- Typed API access generated from `@ms-realestate/contracts`.

## Integration rules

- The admin app consumes the same versioned API as `apps/web`, with different permissions.
- Tenant context comes from the authenticated session and is attached by an interceptor.
- Sensitive actions (role changes, bulk updates, exports) require explicit confirmation and
  server-side authorization; UI hiding is not authorization.
- The admin app must not import frontend feature code from `apps/web`.

## Explicit non-goals for this migration

- No Angular workspace, component, route, or test.
- No placeholder login screen or mock dashboard cards.
- No build/test script in `apps/admin/package.json`.
