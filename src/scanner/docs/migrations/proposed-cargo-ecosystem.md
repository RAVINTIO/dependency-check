---
title: "Migration proposal: Rust ecosystem"
summary: "An additive change to the scan report schema. The ecosystem field gains the value cargo, and the SBOM gains pkg:cargo package URLs."
status: "approved"
version: "0.20.0"
---
# Migration proposal - Rust ecosystem

**Component:** scanner
**Feature:** 0000038-rust
**Decision:** ADR-0032, decided by the agent as an additive change
**Destructive:** no

## Change

| Entity | Field | Type | Nullable | Notes |
|--------|-------|------|----------|-------|
| package entry | ecosystem | string | unchanged | Gains the value `cargo` |
| lockfile entry | ecosystem | string | unchanged | Gains the value `cargo` |
| SBOM component | purl | string | unchanged | Gains the type `pkg:cargo` |

## Compatibility

- `schemaVersion` stays 1. The contract moves to 1.9.0.
- Old reports stay valid. They hold no `cargo` value.
- A reader that filters on `ecosystem` sees Go packages apart from npm packages.

## Rollback

Remove the crates.io adapter. No stored report needs a change.
