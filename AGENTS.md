# AGENTS.md

Guidance for AI agents working in this repository.

## Project

ProductOS is a Digital Product Passport and Product Lifecycle Management platform. The current codebase includes multi-tenant authentication, company-scoped dashboards, seeded PostgreSQL data, and a Next.js workspace UI. README.md has setup and command instructions.

## Stack and Rules

- TypeScript strict mode, ESLint, Prettier, Vitest, Playwright.
- Node.js 22.13+; npm workspaces + Turborepo.
- API: NestJS 12 (ESM, relative imports use `.js`), PostgreSQL, TypeORM 1.x with migrations (`synchronize` disabled).
- Web: Next.js 16 App Router. Read `apps/web/AGENTS.md` and the relevant local Next.js docs before editing web code.
- Local development only: no Docker, cloud services, external auth providers, or paid APIs.
- Do not commit secrets. Use fake local-only values in examples and tests.
- Keep README.md and environment examples in sync with setup or script changes.

## Layout

```text
apps/api/src/
  auth/          Registration, login, JWT guard, profile
  companies/     Tenant entity/service
  dashboard/     Company-scoped dashboard API
  database/      TypeORM config, data source, migrations
  seeds/         Idempotent seed data
  users/         User entity/service
  health/        GET /api/health
  products|components|suppliers|materials|passports|lifecycle/  Dashboard entities
apps/web/src/
  app/           App Router pages
  components/    Workspace shell, dashboard, profile, auth UI
  lib/api.ts     Typed API client
packages/
  domain/              Domain constants
  shared/              Shared types/utilities
  provenance-engine/   Future provenance interface
```

## Important Rules

- Multi-tenancy is mandatory: tenant records carry `company_id`; API queries must be scoped to the authenticated user's company. Registration creates a company with role `admin`.
- Never expose `passwordHash` in API responses. Passwords use Node.js `scrypt` with random salts.
- Schema changes must use TypeORM migrations; register new entities in both the module and `database/data-source.ts` as needed.
- Seeds must remain idempotent.
- Frontend must access backend data only through `apps/web/src/lib/api.ts`.

## Provenance Scope

`@productos/provenance-engine` is currently a placeholder. Do not implement or claim append-only guarantees, hash-linked records, Merkle seals, cryptographic proofs, public passport pages/QR codes, or immutable snapshots without a dedicated request and tests. The current products, components, suppliers, materials, passports, and lifecycle tables only back seeded dashboard data.

## Environment

- Env files are per app: `apps/api/.env` and `apps/web/.env`; keep their `.env.example` files tracked.
- `DATABASE_URL` is required. `JWT_SECRET` and `JWT_EXPIRES_IN` configure auth tokens.
- Seeded local accounts and fake default passwords are documented in README.md; override them through `SEED_*` variables in `apps/api/.env`.

## Commands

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

Run migrations before API integration tests. Run format checks after changes.
