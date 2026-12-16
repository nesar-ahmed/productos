# ProductOS Documentation

ProductOS is a Digital Product Passport and Product Lifecycle Management platform.

## Documents

- [Architecture](./architecture.md) — monorepo structure and implemented infrastructure.
- [Domain Model](./domain-model.md) — core entities, relationships and current domain primitives.
- [Initial Provenance Implementation](./initial-provenance-implementation.md) — plan and limitations for temporary lifecycle event storage.
- [Future Engine Roadmap](./future-engine-roadmap.md) — advanced provenance engine capabilities, not yet implemented.

Also see the repository-level [README](../README.md) for setup instructions and [AGENTS.md](../AGENTS.md) for contributor rules.

## Current Status

Implemented so far:

- npm workspaces and Turborepo task orchestration with strict TypeScript, ESLint, Prettier and Vitest.
- API test suites: unit tests with `@nestjs/testing` and full HTTP/PostgreSQL integration tests for auth, validation and company-scoped dashboards.
- Next.js login page, registration page, profile page and multi-tenant dashboard; `/` redirects to `/login` and signed-in users are redirected away from login/register to the dashboard until sign-out.
- Dashboard and profile pages share a workspace layout: top navbar with account dropdown (Dashboard, Logout) and collapsible left sidebar with static "Soon" entries for planned guide modules. Dashboard metrics, recently updated products and recent lifecycle activity are company-scoped and backed by PostgreSQL data.
- NestJS API with per-application `.env` loading and `/api` prefix.
- PostgreSQL database module using TypeORM with migrations for companies, users, products, components, suppliers, materials, passports and lifecycle events.
- Companies module assigning every user and product record to a company tenant.
- Users module with email uniqueness and `scrypt` password hashing.
- Auth module with company-creating registration, login, JWT bearer authentication and profile endpoint.
- Seeds module creating two isolated company workspaces with realistic product hierarchy data idempotently.
- Health module at `GET /api/health`.
- Swagger UI at `/docs`.
- Foundational domain constants in `@productos/domain`.

Dashboard-supporting tables for products, components, suppliers, materials, passports and lifecycle events exist only to provide seeded dashboard data so far. Full management modules/endpoints for products, components, suppliers, materials and certifications, provenance recording through the package interface, and passport snapshots/public pages/QR codes are planned and not yet implemented.

## Local Database Setup

Start a local PostgreSQL server, then make sure `apps/api/.env` has a working `DATABASE_URL`.

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

Seeded development accounts:

| Role   | Company          | Email                   | Password    |
| ------ | ---------------- | ----------------------- | ----------- |
| admin  | Northline Studio | `admin@productos.local` | `Admin123!` |
| member | Atelier Verde    | `demo@productos.local`  | `Demo1234!` |

Seeded companies demonstrate tenant isolation: each account only sees counts, products and lifecycle activity belonging to its own company.

These credentials are for local development only and are configurable in `apps/api/.env`.
