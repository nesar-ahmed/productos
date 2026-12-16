# AGENTS.md

Guidance for AI agents and contributors working in the ProductOS repository.

## Project Direction

ProductOS is a Digital Product Passport and Product Lifecycle Management platform. The current codebase is the functional foundation: multi-tenant company accounts, authentication, seeded dashboard data and a responsive Next.js dashboard/profile experience.

Read `guide.md` and `docs/` before changing functionality. Keep implemented features clearly separated from planned features. Do not claim a feature works unless it has been tested.

## Stack and Constraints

- TypeScript strict mode; ESLint 10; Prettier; Vitest; Playwright.
- Node.js 22+ (`.nvmrc` is 22, `engines >=22.13.0`).
- npm workspaces + Turborepo.
- NestJS 12 (ESM with `module`/`moduleResolution: NodeNext`; relative imports use `.js` extensions).
- Next.js 16 App Router; before editing Next.js code, read the relevant local docs in `node_modules/next/dist/docs/` as warned by `apps/web/AGENTS.md`.
- PostgreSQL + TypeORM (`synchronize: false`; use migrations).
- Local-only development: no Docker, cloud services, external auth providers or paid/external APIs.

## Layout and Module Boundaries

```text
apps/api/src/
  auth/           Registration, login, JWT guard, profile
  companies/      Company tenant entity/service
  dashboard/      Company-scoped dashboard API and DTOs
  database/       TypeORM module, data-source, migrations
  seeds/          Idempotent company/user/product seed data
  users/          User entity/service
  health/         GET /api/health
  products|components|suppliers|materials|passports|lifecycle/  Entities backing dashboard data
apps/web/src/
  app/            App Router pages (/login, /register, /dashboard, /profile)
  components/     WorkspaceShell, DashboardView, ProfileView, AuthForm, icons
  lib/api.ts      Typed API client and localStorage token access
packages/
  domain/         Domain constants (product status, user roles, provenance types)
  shared/         Shared contracts/utilities (placeholder)
  provenance-engine/  Future application-facing provenance interface (placeholder)
```

Rules:

- Frontend must remain independent from backend business logic; use API endpoints through `apps/web/src/lib/api.ts`.
- Never access database/event persistence directly from controllers or frontend.
- Multi-tenancy is mandatory: every tenant-owned record carries `company_id`; every API query must filter by the authenticated user's company. Registration creates a company with role `admin`.
- `UserProfileDto` / API responses must never expose `passwordHash`.
- Keep attributes/constraints enforced via migrations and explicit DTO validation (`class-validator`, global `ValidationPipe`).
- Avoid dead buttons/links. Static sidebar entries are intentionally non-interactive placeholders marked "Soon".

## Environment and Database

- Env files are per-app: `apps/api/.env` and `apps/web/.env`; keep each `.env.example` in sync with its `.env`. `.env` files are gitignored.
- Do not commit secrets.
- Useful commands:

  ```bash
  npm run dev
  npm run build
  npm run lint
  npm run typecheck
  npm run test
  npm run test:api:unit
  npm run test:api:integration
  npm run test:e2e
  npm run format:check
  npm run db:migrate
  npm run db:migration:show
  npm run db:seed
  ```

- API data source for TypeORM CLI is `apps/api/src/database/data-source.ts` (compiled to `dist/`). New entities must be registered in the data source if used by CLI/migrations.
- Seeds are idempotent; do not duplicate seeded rows on re-run.
- Seeded local accounts (configurable via `apps/api/.env`):
  - `admin@productos.local` / `Admin123!` — Northline Studio (admin)
  - `demo@productos.local` / `Demo1234!` — Atelier Verde (member)

## Provenance Limitations

The `@productos/provenance-engine` package is currently a placeholder; **no application-facing event recording interface is implemented yet**. The API has a `lifecycle_events` table and seeded rows used by the dashboard, but no CRUD/write API or provenance engine implementation.

Do not claim or implement without a dedicated request/tests:

- Append-only guarantees, versioned record formats, hash-linked provenance, temporal component graph, single-writer concurrency, crash recovery, failure simulation, Merkle-sealed passports, cryptographic inclusion proofs.
- Public passport page/QR generation or immutable passport snapshots (planned; only a minimal `passports` table for dashboard counts exists).

Any future provenance features must stay behind the `@productos/provenance-engine` application-facing interface and be documented honestly.

## Quality Workflow

After changes, run:

```bash
npm run format:check
npm run build
npm run lint
npm run typecheck
npm run test
```

For UI/auth/dashboard changes, also run `npm run test:e2e` against running web/API servers (default `http://localhost:3000` and `http://localhost:4000`).

API testing:

- Vitest is configured in `apps/api/vitest.config.ts` with `unplugin-swc` so NestJS decorators emit the metadata required for dependency injection in unit/integration tests.
- Unit tests live beside source in `apps/api/src/**/*.spec.ts` and use `@nestjs/testing` where Nest DI applies.
- Integration tests live in `apps/api/test/**/*.spec.ts`; they boot the real Nest application against the local PostgreSQL database, exercise the HTTP pipeline and clean up created companies. Migrations must be applied before running them.

- Add/update tests for meaningful behavior changes.
- Provide loading, empty and error states for UI data flows.
- Update relevant docs when behavior, routes, schema, env vars or status changes.
- Do not leave TODO placeholders for major functionality; clearly mark planned vs implemented in docs.
