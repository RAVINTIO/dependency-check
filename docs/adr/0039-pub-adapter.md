---
title: "ADR 0039: Pub adapter"
summary: "How the scanner reads pubspec.lock and flags each Dart package."
status: "accepted"
component: "scanner"
version: "0.27.0"
---
# ADR-0039 - Pub adapter

**Feature:** 0000045-dart
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-14T05:59:10Z

## Context

Dart and Flutter apps commit `pubspec.lock`, a YAML file that pub writes. Each package block holds a dependency kind, a source, a version, and a hash for hosted packages. OSV names the ecosystem `Pub`.

## Decision

- A Pub adapter with id `pub` reads `pubspec.lock` with a line reader for the form that pub writes.
- Hosted and git packages give one record each. SDK and path packages give none.
- `direct main` and `direct overridden` read direct runtime. `direct dev` reads direct dev.
- A hosted `sha256` becomes a `sha256-` integrity. A git package resolves to `git+url#resolved-ref`.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Add a YAML library | Reads any YAML, but breaks the zero-dependency rule in ADR-0002 | Rejected |
| Write a general YAML parser | Broad, but large for one fixed form | Rejected |

## Consequences

- Dart apps get OSV, hash, policy, and SBOM results with direct and dev flags.
- A hand-edited lockfile in another YAML form raises a lockfile error.
