---
title: "Rust crates"
summary: "The Rust lockfile the scanner reads, how each crate gets its flags and hash, and which checks run."
---
# Rust crates

The crates.io adapter reads each `Cargo.lock` file, versions 1 to 4. [ADR-0032](adr/0032-rust-adapter.md) records the design.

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

The registry, reputation, and source checks serve npm only.
