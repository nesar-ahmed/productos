# ProductOS

ProductOS is a Digital Product Passport and Product Lifecycle Management platform. It helps manufacturers organize products, components, materials, suppliers, certifications and lifecycle data, and will generate public digital product passports.

This repository currently contains the working foundation: a multi-tenant authentication flow, company-scoped dashboard backed by local PostgreSQL data, responsive workspace UI, and a documented roadmap for the remaining modules.

## Implemented Functionality

- npm workspaces monorepo orchestrated by Turborepo with strict TypeScript, ESLint, Prettier and Vitest.
- NestJS 12 API (ESM) with global `/api` prefix and Swagger UI at `/docs`.
- PostgreSQL persistence via TypeORM with compiled migrations and idempotent seeds.
- Multi-tenant company workspaces:
  - Every user belongs to one company.
  - Registration creates a new company workspace and makes the registrant its admin.
  - Dashboard queries are always scoped to the authenticated user's company.
- Authentication:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `GET /api/auth/profile` (JWT bearer)
  - Passwords hashed with Node.js `scrypt` and per-user random salts.
- Dashboard:
  - Company-scoped totals for products, components, suppliers and materials.
  - Count of distinct products with published passports.
  - Recently updated products.
  - Recent lifecycle activity.
  - All numbers and lists come from PostgreSQL, not hardcoded values.
- Next.js 16 App Router frontend:
  - No marketing home page: `/` redirects to `/login`.
  - Login (`/login`), registration (`/register`), profile (`/profile`) and dashboard (`/dashboard`) pages.
  - Signed-in users are redirected away from login/register until sign-out.
  - Shared workspace shell with top navbar, account dropdown (Dashboard, Logout) and collapsible left sidebar.
  - Collapsed sidebar icons only with hover/focus tooltips.
  - Full-width responsive layouts for desktop, tablet and mobile.
- Health endpoint at `GET /api/health`.
- Foundational domain constants in `@productos/domain` for product statuses, user roles, provenance entity types and lifecycle event types.

## Planned / Not Yet Implemented

The following described in `guide.md` are intentionally **not implemented yet** and are documented only as plans:

- Product, component, supplier, material and certification CRUD modules and management pages.
- Nested component relationships and circular relationship prevention.
- Certification records and verification status persistence.
- Lifecycle event writing through the `@productos/provenance-engine` interface.
- Digital product passport publishing, snapshot persistence and immutability workflow.
- Public passport page, QR code generation/download, and public access.
- Advanced provenance engine capabilities (append-only log, hash linking, Merkle seals, cryptographic inclusion proofs, crash recovery, deterministic failure simulation).

Dashboard-supporting TypeORM tables for products, components, suppliers, materials, passports and lifecycle events currently exist for seeded dashboard data only. The static "Soon" sidebar links are placeholders for these planned modules.

## Tech Stack

- TypeScript (strict)
- Node.js 22+ (`.nvmrc` targets Node 22; configured engine is `>=22.13.0`)
- npm workspaces + Turborepo
- Next.js 16 / React 19
- NestJS 12
- PostgreSQL + TypeORM 1.x
- Vitest and Playwright
- ESLint 10 + Prettier

## Repository Structure

```text
apps/
  api/                      NestJS API, migrations, seeds, Swagger
  web/                      Next.js app, shared workspace UI, Playwright tests
packages/
  domain/                   Domain constants and future business rules
  shared/                   Shared types and utilities
  provenance-engine/        Future application-facing provenance interface
docs/
  README.md                 Documentation index and local setup
  architecture.md           Implemented infrastructure and planned layers
  domain-model.md           Entities, tenancy and current implementation status
  initial-provenance-implementation.md
  future-engine-roadmap.md
README.md
AGENTS.md
```

## Prerequisites

- Node.js 22.13+ (Node 24 also works with the configured engines range).
- npm 11+.
- A local PostgreSQL server (no Docker, cloud services, external auth or paid APIs are required).

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Ensure local PostgreSQL is running and create the database/user matching `apps/api/.env` (`DATABASE_URL`).

3. Create local environment files from the examples (or adjust existing ones):

   ```bash
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env
   ```

4. Run migrations and seeds:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. Start both applications:

   ```bash
   npm run dev
   ```

6. Install Playwright's Chromium browser once before running E2E tests:

   ```bash
   npx playwright install chromium
   ```

API integration tests use the configured local PostgreSQL database and create/clean up their own temporary companies. Ensure the database is running and migrations are applied before running `npm run test:api:integration`.

### Local URLs

| Service    | URL                                |
| ---------- | ---------------------------------- |
| Web app    | `http://localhost:3000`            |
| API base   | `http://localhost:4000/api`        |
| Health     | `http://localhost:4000/api/health` |
| Swagger UI | `http://localhost:4000/docs`       |

## Seeded Development Accounts

| Role   | Company          | Email                   | Password    |
| ------ | ---------------- | ----------------------- | ----------- |
| admin  | Northline Studio | `admin@productos.local` | `Admin123!` |
| member | Atelier Verde    | `demo@productos.local`  | `Demo1234!` |

Seed credentials and company data are local-development only and configurable through `apps/api/.env`. Each seeded account sees only its own company's dashboard data.

## Scripts

| Command                           | Purpose                                          |
| --------------------------------- | ------------------------------------------------ |
| `npm run dev`                     | Run API and web in watch/development mode        |
| `npm run build`                   | Build all workspaces through Turborepo           |
| `npm run lint`                    | Lint all workspaces                              |
| `npm run typecheck`               | Typecheck all workspaces                         |
| `npm run test`                    | Run all workspace tests                          |
| `npm run test:api:unit`           | Run API unit tests with Vitest                   |
| `npm run test:api:integration`    | Run API HTTP/PostgreSQL integration tests        |
| `npm run test:e2e`                | Run Playwright E2E tests against running servers |
| `npm run format` / `format:check` | Format / verify formatting with Prettier         |
| `npm run db:migrate`              | Build API and run pending TypeORM migrations     |
| `npm run db:migration:show`       | Show applied/pending migrations                  |
| `npm run db:seed`                 | Build API and run idempotent seeds               |
| `npm run clean`                   | Remove build output, caches and node_modules     |

## Documentation

- [Documentation index](docs/README.md)
- [Architecture](docs/architecture.md)
- [Domain model](docs/domain-model.md)
- [Initial provenance implementation](docs/initial-provenance-implementation.md)
- [Future engine roadmap](docs/future-engine-roadmap.md)
- [Contributor/agent guide](AGENTS.md)

## Environment Notes

- Each app owns its environment file: `apps/api/.env` and `apps/web/.env`, with matching `.env.example` files tracked in git.
- `DATABASE_URL` is required by the API. `JWT_SECRET` and `JWT_EXPIRES_IN` configure authentication tokens.
- The frontend only talks to the backend through `NEXT_PUBLIC_API_URL` and stores its access token in browser `localStorage`.
- Schema changes must use TypeORM migrations (`synchronize` stays disabled).
