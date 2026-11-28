# Architecture overview

The repository is a Bun workspace with one implemented application and two documented
future applications.

```text
MS-RealEstate/
├── apps/
│   ├── web/           React 19 portfolio + TanStack Start SSR (implemented)
│   ├── api/           ASP.NET Core REST API blueprint (docs only)
│   └── admin/         Angular admin blueprint (docs only)
├── packages/
│   ├── config/        Shared Prettier config (implemented)
│   └── contracts/     Reserved typed API contracts (docs only)
├── docs/              Architecture, development, security, QA
├── scripts/           Build artifact verification
└── .github/           CI and issue templates
```

## Design principles

1. **One real product at a time.** Only `apps/web` has runtime code.
2. **Thin routes.** Route files define metadata and compose layouts; business/presentation
   logic lives in `features`, `app/layouts`, and shared components.
3. **Generated artifacts stay generated.** TanStack Router owns `src/routeTree.gen.ts`.
4. **No cross-app shortcuts.** Future API/admin code communicates through versioned
   contracts in `packages/contracts`.
5. **Tooling is workspace-wide.** Root scripts are the only supported entry points; each
   delegates to a concrete workspace script.
6. **Vendor-neutral runtime.** Error capture, reporting, and build tooling are owned by this
   repository rather than by an external app platform.

See the topic documents for the detailed rules.
