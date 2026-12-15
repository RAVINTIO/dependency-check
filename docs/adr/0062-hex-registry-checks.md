---
title: "ADR 0062: Elixir registry checks"
summary: "How the licence and maintenance checks serve Hex packages from the hex.pm API."
status: "proposed"
component: "scanner"
version: "0.49.0"
---
# ADR-0062 - Elixir registry checks

**Feature:** 0000066-hex-registry-checks
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T04:43:21Z

## Context

ADR-0041 reads `mix.lock`. The licence and maintenance checks skip Hex packages. deps.dev holds no Hex data. hex.pm serves package data with no token.

## Decision

- `releaseInfoClients` gains a hex.pm client for the `hex` ecosystem.
- The client reads `/api/packages/{name}` once per name per scan.
- The licence comes from `meta.licenses`, joined by `AND`.
- A `retirements` entry for the locked version counts as yanked.
- A GitHub URL in `meta.links` feeds the Scorecard checks.
- A git package or a 404 response gives no finding.
- `LICENCE_ECOSYSTEMS` gains Hex. The term "retirement" enters the glossary.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read each release endpoint | Holds no licence, so a second read per package | Rejected |
| Join licences with `OR` | Hex does not say whether entries are alternatives | Rejected |

## Consequences

- Hex packages gain licence and maintenance findings, with one hex.pm read per name per scan.
- The licence comes from the package, so it can differ from the licence of the locked version.
