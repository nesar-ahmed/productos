# ProductOS

Digital Product Passport and Product Lifecycle Management platform.

## Requirements

- Node.js 22.13+
- npm 11+
- Local PostgreSQL running

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create environment files:

   ```bash
   cp apps/api/.env.example apps/api/.env
   cp apps/web/.env.example apps/web/.env
   ```

3. Update `apps/api/.env` with your local PostgreSQL `DATABASE_URL` and local seed passwords (`SEED_ADMIN_PASSWORD`, `SEED_DEMO_PASSWORD`). Update `apps/web/.env` if the API URL differs from the default. If seed passwords are left blank, the fake local-only defaults below are used.

4. Run migrations and seed data:

   ```bash
   npm run db:migrate
   npm run db:seed
   ```

5. Start the apps:

   ```bash
   npm run dev
   ```

Run migrations before integration tests. For E2E tests, install Chromium once:

```bash
npx playwright install chromium
```

## Seeded Accounts

| Role   | Email                   | Default local password |
| ------ | ----------------------- | ---------------------- |
| admin  | `admin@productos.local` | `fake-admin-password`  |
| member | `demo@productos.local`  | `fake-demo-password`   |

## Local URLs

| Service    | URL                                |
| ---------- | ---------------------------------- |
| Web app    | `http://localhost:3000`            |
| API base   | `http://localhost:4000/api`        |
| Health     | `http://localhost:4000/api/health` |
| Swagger UI | `http://localhost:4000/docs`       |

## Commands

| Command                        | Purpose                                       |
| ------------------------------ | --------------------------------------------- |
| `npm run dev`                  | Run API and web in development mode           |
| `npm run build`                | Build all workspaces                          |
| `npm run lint`                 | Lint all workspaces                           |
| `npm run typecheck`            | Typecheck all workspaces                      |
| `npm run test`                 | Run workspace tests                           |
| `npm run test:api:unit`        | Run API unit tests                            |
| `npm run test:api:integration` | Run API integration tests (requires Postgres) |
| `npm run test:e2e`             | Run Playwright E2E tests                      |
| `npm run format`               | Format with Prettier                          |
| `npm run format:check`         | Check formatting                              |
| `npm run db:migrate`           | Run pending database migrations               |
| `npm run db:migration:show`    | Show applied and pending migrations           |
| `npm run db:seed`              | Seed local development data                   |
| `npm run clean`                | Remove build output, caches and node_modules  |

## Project Structure

```text
apps/
  api/     NestJS API, TypeORM migrations, seeds, Swagger
  web/     Next.js frontend and Playwright tests
packages/
  domain/              Domain constants
  shared/              Shared types and utilities
  provenance-engine/   Future provenance interface
```
