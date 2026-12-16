# Initial Provenance Implementation

## Current Status

Partially scaffolded, not yet implemented as a recording engine.

What exists today:

- `lifecycle_events` table and `LifecycleEvent` TypeORM entity (event type, entity type/id, description, optional before/after JSONB state, occurred timestamp, company ID).
- Seeded lifecycle event rows used by the dashboard's "Recent lifecycle activity" panel.
- Lifecycle event type constants in `@productos/domain`.

What does **not** exist yet:

- An application-facing recording interface in `@productos/provenance-engine` (the package is currently a placeholder export).
- Any write/CRUD API for lifecycle events.
- Automatic event recording when application operations change data.
- Final provenance-engine features.

## Intended Approach

The initial version will record important application operations as lifecycle events stored in PostgreSQL.

Event examples:

- Product created.
- Product updated.
- Product archived.
- Component added or replaced.
- Supplier assigned.
- Origin changed.
- Certification added.
- Passport published.

Each event will record event type, entity type, entity identifier, description, timestamp and relevant before/after data.

## Boundaries

Event recording will live behind an application-facing interface exposed by `@productos/provenance-engine`.

- NestJS controllers and services will call the interface, not the persistence implementation.
- The frontend will never access event persistence directly.
- The PostgreSQL-backed implementation will be replaceable without changing application modules.

## Honest Limitations

The PostgreSQL event table is a temporary implementation, not the final provenance engine. It does not currently provide:

- Append-only storage guarantees enforced by a custom event log.
- Versioned record formats.
- Hash-linked provenance records.
- Temporal component graph queries.
- Single-writer concurrency control.
- Crash recovery.
- Deterministic failure simulation.
- Merkle-sealed passports or cryptographic inclusion proofs.

Events stored in PostgreSQL can be modified by database administrators and should not be treated as tamper-evident or cryptographically verifiable. Seeded dashboard events are sample application data only.
