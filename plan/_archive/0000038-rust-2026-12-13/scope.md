---
title: "Scope - rust"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.20.0"
---
# Scope - rust

**Feature:** 0000038-rust
**Version:** 0.20.0

## In Scope
- `Cargo.lock` versions 1 to 4.
- OSV advisories, hash findings, and SBOM entries for crates.

## Out of Scope
- Dev and build flags, and yanked crate detection.
- An availability target for a local CLI.

## Deferred
- Licence, maintenance, and yanked checks for Rust. They block nothing in this row.
