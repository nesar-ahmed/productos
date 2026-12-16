# Architecture

## Monorepo Structure

ProductOS is an npm workspaces monorepo orchestrated by Turborepo.

```text
apps/
  api/                      NestJS API (ESM)
  web/                      Next.js web application
packages/
  domain/                   Domain constants and business rules
  shared/                   Shared types and utilities
  provenance-engine/        Application-facing provenance interface
docs/                       Project documentation
```

The frontend is independent from backend business logic and only consumes shared contracts or API endpoints.

## Implemented in the Current Foundation

### API (`apps/api`)

- NestJS 12 with ESM modules.
- Global configuration through `@nestjs/config`, loading `apps/api/.env`.
- All API routes use the global prefix `/api`.
- CORS configured from `CORS_ORIGIN`.
- Swagger UI served at `/docs` (`SWAGGER_PATH` defaults to `docs`).
- Health module exposing `GET /api/health`.
- Global validation pipe with whitelist and payload transformation.
- Database module connecting to PostgreSQL through TypeORM using `DATABASE_URL`.
- TypeORM migration workflow with compiled data source (`npm run db:migrate`).
- Companies module with `Company` entity and slug/service for company workspaces.
- Users module storing `User` entities with unique email, company membership and `scrypt` password hashes.
- Auth module exposing `POST /api/auth/register`, `POST /api/auth/login` and guarded `GET /api/auth/profile` with JWT bearer tokens. Registration creates a company workspace with the registrant as admin.
- JWT guard resolves the current user and company from PostgreSQL on each authenticated request.
- Dashboard module exposing guarded `GET /api/dashboard`, with all metrics, recent products and lifecycle activity filtered by the authenticated user's company.
- Database entities and migration for products, components, suppliers, materials, passports and lifecycle events supporting the dashboard queries.
- Seeds module creating idempotent seed users plus two company workspaces with realistic product data and isolated metrics.
- Vitest configured with SWC decorator metadata support for NestJS unit tests (`src/**/*.spec.ts`) and HTTP/PostgreSQL integration tests (`test/**/*.spec.ts`).

### Web (`apps/web`)

- Next.js App Router with TypeScript.
- Next.js native environment loading from `apps/web/.env`.
- Shared workspace packages transpiled through `transpilePackages`.
- No marketing home page: `/` redirects to `/login`. Login (`/login`), company registration (`/register`), account profile (`/profile`) and authenticated dashboard (`/dashboard`) pages.
- Signed-in users are redirected from `/login` and `/register` to `/dashboard` until they sign out.
- Shared workspace layout for dashboard and profile pages: full-width responsive content, a top navbar showing the current page title and an account dropdown (Dashboard, Logout), plus a collapsible left sidebar. Company name lives in the sidebar brand instead of repeating beside the user in the top bar.
- Sidebar includes Dashboard, Profile and static "Soon" navigation entries for planned guide modules (Products, Components, Suppliers, Materials, Certifications, Lifecycle history, Passports, QR codes). Collapsed mode shows icons only with hover/focus tooltips for labels and static entries show "Coming soon" tooltips.
- Dashboard displays company-scoped totals for products, components, suppliers, materials and products with published passports, plus recently updated products and recent lifecycle activity from real database data.
- API access through `NEXT_PUBLIC_API_URL`; access token stored in browser `localStorage`.

### Packages

- `@productos/domain` contains foundational product status, user role and provenance constants.
- `@productos/shared` is reserved for cross-application types and utilities.
- `@productos/provenance-engine` is reserved for the application-facing provenance event interface.

### Environment Variables

Each application keeps its own `.env` and matching `.env.example`.

### API (`apps/api/.env`)

| Variable              | Purpose                                |
| --------------------- | -------------------------------------- |
| `NODE_ENV`            | Runtime environment                    |
| `PORT`                | API HTTP port                          |
| `CORS_ORIGIN`         | Allowed web origin(s), comma-separated |
| `SWAGGER_PATH`        | Swagger UI route (default `docs`)      |
| `DATABASE_URL`        | PostgreSQL connection string           |
| `JWT_SECRET`          | Secret used to sign JWT access tokens  |
| `JWT_EXPIRES_IN`      | Access token lifetime in seconds       |
| `SEED_ADMIN_NAME`     | Seed admin display name                |
| `SEED_ADMIN_EMAIL`    | Seed admin email                       |
| `SEED_ADMIN_PASSWORD` | Seed admin password                    |
| `SEED_DEMO_NAME`      | Seed member display name               |
| `SEED_DEMO_EMAIL`     | Seed member email                      |
| `SEED_DEMO_PASSWORD`  | Seed member password                   |

### Web (`apps/web/.env`)

| Variable              | Purpose                             |
| --------------------- | ----------------------------------- |
| `NEXT_PUBLIC_API_URL` | API base URL exposed to the browser |

## Planned Architecture

Planned application layers:

1. Product, component, supplier, material and certification CRUD modules and web management pages.
2. Digital product passport snapshots, publishing workflow, public passport pages and QR codes.
3. Lifecycle event recording behind the `@productos/provenance-engine` interface.
4. Full dashboard drill-downs and reporting once management modules are available.

These features are not implemented yet. Dashboard entities currently exist to provide real company-scoped data for the dashboard; only the dashboard and auth modules expose API endpoints.
