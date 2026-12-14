---
title: "ADR 0044: Hackage adapter"
summary: "How the scanner reads cabal freeze files and Stack lockfiles."
status: "accepted"
component: "scanner"
version: "0.32.0"
---
# ADR-0044 - Hackage adapter

**Feature:** 0000050-haskell
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-14T06:27:50Z

## Context

Haskell projects pin versions in `cabal.project.freeze` or `stack.yaml.lock`. A freeze file lists version constraints. A Stack lockfile lists extra-deps only and names a Stackage snapshot for the rest. Neither file pins a package archive hash. OSV names the ecosystem `Hackage`.

## Decision

- A Hackage adapter with id `hackage` reads both files with line readers.
- Each freeze `==` pin gives one record. Flag items and `installed` boot packages give none.
- Each Stack `hackage` entry gives one record, split at the last hyphen before the version. A git entry resolves to `git+url#commit`.
- No record carries an integrity. `integrity-missing` gives a Hackage record a 0-point `info` finding, as for CRAN in ADR-0043.
- A Stack lockfile entry notes that snapshot packages stay unread.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Fetch the Stackage snapshot named in the lockfile | Covers every package, but adds a network read per lockfile | Deferred to a backlog entry |
| Use the cabal file hash as an integrity | Present, but it covers a cabal file revision, not the archive | Rejected |

## Consequences

- cabal and Stack projects get OSV results and SBOM entries.
- A Stack project's snapshot packages stay unscanned until a backlog entry lands.
