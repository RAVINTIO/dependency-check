---
title: "ADR 0055: Rust registry checks"
summary: "How the licence and maintenance checks serve crates from the deps.dev cargo system."
status: "accepted"
component: "scanner"
version: "0.42.0"
---
# ADR-0055 - Rust registry checks

**Feature:** 0000057-rust-registry-checks
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T04:09:52Z

## Context

ADR-0032 reads `Cargo.lock`, and the licence and maintenance checks skip crates. ADR-0054 added a deps.dev version client for any system, and an `infos` map of release-data clients by ecosystem.

## Decision

- The `infos` map gains a deps.dev client for the `cargo` system.
- deps.dev marks a yanked crate version `isDeprecated`, so a yanked crate warns with the ADR-0054 reason.
- `LICENCE_ECOSYSTEMS` gains Cargo.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| The crates.io API | Gives the yanked flag too, but needs a User-Agent with contact details and a second client | Rejected |
| A yanked reason apart from deprecation | A clearer reason, but a second rule for one source field | Rejected |

## Consequences

- Crates gain licence and maintenance findings, with one deps.dev read per version per scan.
- A yanked crate reads "version deprecated on its registry".
