---
title: "ADR 0041: Hex adapter"
summary: "How the scanner reads mix.lock and names each Elixir package."
status: "proposed"
component: "scanner"
version: "0.29.0"
---
# ADR-0041 - Hex adapter

**Feature:** 0000047-elixir
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-14T06:12:03Z

## Context

Elixir apps commit `mix.lock`, an Elixir map literal that Mix writes with one entry per line. A Hex entry holds the package name, the version, and the tarball hash. The map key can differ from the package name. OSV names the ecosystem `Hex`.

## Decision

- A Hex adapter with id `hex` reads `mix.lock` with a line reader for the entries that Mix writes.
- A Hex entry gives one record named by the package atom in its tuple. Its outer hash becomes a `sha256-` integrity.
- A git entry gives one record named by its key, with the commit as the version and `git+url#commit` as resolved.
- No record reads direct, as `mix.exs` is code. The lockfile entry notes this.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Name records by the map key | Short, but OSV names the Hex package | Rejected |
| Mark packages that no other entry needs as direct | Close, but wrong for a direct dependency that another entry also needs | Rejected |

## Consequences

- Elixir apps get OSV, hash, and SBOM results.
- A hand-edited lockfile with a multi-line entry raises a lockfile error.
