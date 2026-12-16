# Future Engine Roadmap

These capabilities are part of the long-term ProductOS direction and are **not implemented** in the initial application.

## Planned Capabilities

- Custom append-only event log.
- Versioned record formats.
- Hash-linked provenance records.
- Temporal component graph.
- Single-writer concurrency control.
- Crash recovery.
- Deterministic failure simulation.
- Merkle-sealed digital passports.
- Cryptographic inclusion proofs.

## Separation from the Current Foundation

The current implementation focuses on a company-scoped auth and dashboard foundation over PostgreSQL with clean package boundaries:

- `@productos/domain` holds domain constants and future business rules.
- `@productos/shared` is reserved for shared contracts and utilities.
- `@productos/provenance-engine` is intended to expose an application-facing interface so the persistence implementation can later be replaced. Its application-facing interface is not implemented yet.

Dashboard-supporting tables and seed rows exist for products, components, suppliers, materials, passports and lifecycle events, but management modules and passport/QR workflows remain future work.

Until the roadmap items are implemented and tested, the application must not claim immutability, tamper evidence or cryptographic verification of lifecycle events or passports beyond stored application records.
