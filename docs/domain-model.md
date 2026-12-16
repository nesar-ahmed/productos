# Domain Model

## Current Implementation

The `@productos/domain` package currently defines:

- `PRODUCT_STATUSES`: `draft`, `active`, `archived`.
- `USER_ROLES`: `admin`, `member`.
- `PROVENANCE_ENTITY_TYPES`: `product`, `component`, `supplier`, `material`, `certification`, `passport`.
- `LIFECYCLE_EVENT_TYPES`: event names for product, component, supplier, origin, certification and passport operations.

Implemented persistence (TypeORM migrations):

- Migration `CreateUsersTable1797452872967`: `users`.
- Migration `CreateCompaniesAndDashboardTables1797453500000`: `companies`, `users.company_id` tenancy link, `suppliers`, `materials`, `products`, `components`, `passports` and `lifecycle_events`.
- Local seeds create two companies (`Northline Studio`, `Atelier Verde`), one admin and one member account, and company-isolated products, components, suppliers, materials, passports and lifecycle events.

Only the users, companies, auth and dashboard modules expose application services/endpoints so far. The remaining entities support dashboard data and will be extended by their management modules later.

## Entities

### Company (Implemented)

Fields: UUID id, name, unique slug, created and updated timestamps.

Every user and every tenant-owned record references a company. All dashboard queries filter by the authenticated user's company.

### User (Implemented)

Fields: UUID id, name, unique email, password hash, role (`admin` or `member`), company ID, created and updated timestamps.

Passwords are hashed with Node.js `scrypt` and a random per-user salt before storage. Password hashes are never returned by API responses.

### Product (Implemented table, dashboard-backed)

Fields: UUID id, company ID, name, SKU (unique per company), description, brand, category, image URL, country of manufacture, production date, status (`draft`, `active`, `archived`), timestamps.

Relationships:

- Belongs to a company.
- Has many components.
- Has many lifecycle events.
- Has many passports.

Product management endpoints are planned.

### Component (Implemented table, dashboard-backed)

Fields: UUID id, company ID, product ID, name, description, quantity, unit, country of origin, optional material ID, optional supplier ID, timestamps.

Relationships:

- Belongs to a company.
- Belongs to a product.
- May reference a material.
- May reference a supplier.

Nested parent-child relationships through `ComponentRelationship` are planned for the component management module. Circular component relationships must be rejected by domain/service validation.

### ComponentRelationship (Planned)

Explicit parent-child relationship between components, including quantity and unit context for hierarchy edges.

### Supplier (Implemented table, dashboard-backed)

Fields: UUID id, company ID, name, country, contact name/email/phone, status (`active`, `inactive`), timestamps.

Relationships:

- Belongs to a company.
- Referenced by components.
- Certifications are planned.

### Material (Implemented table, dashboard-backed)

Fields: UUID id, company ID, name, category, description, country of origin, composition, recyclability information, timestamps.

Relationships:

- Belongs to a company.
- Referenced by components.

### Certification (Planned)

No certification table or module is implemented yet.

Fields: name, issuing organization, certificate reference, issue date, expiration date, verification status, document URL/reference, timestamps.

Associations: product, component or supplier.

Certification status represents stored application data only. ProductOS does not claim external certificate verification.

### LifecycleEvent (Implemented table, dashboard-backed)

Fields: UUID id, company ID, event type, entity type, entity identifier, description, optional before/after JSON state, occurred timestamp.

Seeded events populate recent lifecycle activity for the dashboard. There is no lifecycle event write API yet, and the `@productos/provenance-engine` package is still a placeholder. Event recording through that interface and a PostgreSQL-backed temporary provenance implementation are still planned.

### Passport (Implemented table, dashboard-backed)

Fields: UUID id, company ID, product ID, unique public identifier, version, published timestamp, created timestamp. A product-version pair is unique.

Dashboard counts distinct products with at least one published passport. Full snapshot persistence (`PassportSnapshot`), publishing workflow and public passport pages are planned.

### PassportSnapshot (Planned)

A passport snapshot stores the product information, component hierarchy, materials, suppliers, certifications and lifecycle summary at publication time.

Later product edits must not change existing passport snapshots. Publishing again creates a new passport version or snapshot.

## Domain Rules

Implemented:

- Dashboard metrics and recent activity are always queried from PostgreSQL and scoped to the authenticated user's company.
- Products use `draft`, `active` and `archived` statuses.
- Users belong to exactly one company; registration creates a new company with the registrant as admin.

To implement with future modules:

- Products transition between draft, active and archived states through management flows.
- Component hierarchies cannot contain cycles.
- Every published passport has at least one immutable snapshot.
- Lifecycle events are appended through the provenance engine interface.
