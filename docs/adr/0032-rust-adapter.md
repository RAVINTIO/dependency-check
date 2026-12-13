---
title: "ADR 0032: Rust adapter"
summary: "How the scanner reads Cargo.lock, sets direct flags from workspace members, and serves every adapter in the vulnerability check."
status: "accepted"
component: "scanner"
version: "0.20.0"
---
# ADR-0032 - Rust adapter

**Feature:** 0000038-rust
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-13T23:39:21Z

## Context

Rust repos hold `Cargo.lock`, a TOML file. It lists every crate with its source and checksum. It does not mark dev or build dependencies.

## Decision

- A crates.io adapter with id `cargo` reads `Cargo.lock` through the TOML subset reader of ADR-0030.
- A package with no `source` is a workspace member. It gives no record, and the crates it names read direct.
- Every crate reads runtime, as the lockfile holds no dev flag.
- A checksum becomes an SRI `sha256-` token.
- The known-vulnerability check serves every adapter id, so a later adapter needs no change there.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read each member's `Cargo.toml` for dev flags | Accurate, but needs one read per member | Rejected |
| Keep a hand-written served list | Explicit, but each new adapter must edit the check | Rejected |

## Consequences

- Rust repos get OSV, hash, and SBOM results.
- A dev-only crate weighs as runtime.
