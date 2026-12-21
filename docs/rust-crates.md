---
title: "Rust crates"
summary: "The Rust lockfile the scanner reads, how each crate gets its flags and hash, and which checks run."
---
# Rust crates

The crates.io adapter reads each `Cargo.lock` file, versions 1 to 4. [ADR-0032](adr/0032-rust-adapter.md) records the design. CI checks the JSDoc types of this code with strict `tsc` ([ADR-0097](adr/0097-strict-jsdoc-type-check.md)).

## Records

- Each package with a `source` gives one crate record.
- A package with no `source` is a workspace member. It gives no record, and each crate it names counts as direct.
- Every crate counts as a runtime dependency, as `Cargo.lock` does not mark dev or build dependencies.
- The `checksum` field, or a version 1 checksum under `[metadata]`, becomes the crate hash.
- A git crate has no checksum, so it gets an `info` finding.
- An unknown lockfile version makes the file unread.

## Checks

Crates get these results:

- `known-vulnerability`, with OSV ecosystem `crates.io`.
- `integrity-missing`, which warns when a registry crate has no checksum.
- A `pkg:cargo` component in the SBOM, with its SHA-256 hash.
- `licence` and `maintenance-health`, from the deps.dev version data. A yanked crate warns ([ADR-0055](adr/0055-rust-registry-checks.md)).

- `registry-identity`, which blocks a crate whose `Cargo.lock` checksum differs from the crates.io index. A crate from another registry gets an `info` finding.
- `reputation`, which reads the downloads and dependents of a crate that crates.io created in the last 365 days. It applies the npm spike and unused rules ([ADR-0070](adr/0070-crates-gems-reputation.md)).

The source checks serve npm only.
