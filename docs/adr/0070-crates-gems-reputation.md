---
title: "ADR 0070: Rust and Ruby reputation"
summary: "How crates and gems take registry identity checks, and crates take reputation checks."
status: "proposed"
component: "scanner"
version: "0.56.0"
---
# ADR-0070 - Rust and Ruby reputation

**Feature:** 0000076-crates-gems-reputation
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T23:22:34Z

## Context

The registry identity and reputation checks serve npm only. crates.io and RubyGems publish version hashes, and crates.io publishes daily downloads and dependents.

## Decision

- A registry-data client per ecosystem gives `hashes(pkg)` and, where the registry has the data, `stats(pkg)`.
- The registry identity check compares a crate or gem lockfile hash with the registry hash and blocks on a difference.
- The reputation check applies the npm spike and unused rules to young crates.
- RubyGems gets no reputation check, as it serves no download time series.
- The crates.io client sends the user agent `dependency-check-scanner`, as crates.io refuses requests without one.
- The glossary gains the term "registry hash".

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read hashes from deps.dev | deps.dev serves no crate or gem archive hash | Rejected |
| Use RubyGems total downloads | No rule can judge a total without its time span | Rejected |
| Extend the npm registry client | Mixes four registry formats in one client | Rejected |

## Consequences

- The scanner blocks a crate or gem with a forged hash.
- Later reputation rows add clients to the same maps.
