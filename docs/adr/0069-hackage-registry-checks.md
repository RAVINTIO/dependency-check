---
title: "ADR 0069: Hackage checks"
summary: "How Hackage packages take licence and maintenance data from Hackage."
status: "accepted"
component: "scanner"
version: "0.55.0"
---
# ADR-0069 - Hackage checks

**Feature:** 0000075-hackage-registry-checks
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T23:17:45Z

## Context

Hackage records get no licence or maintenance finding. Hackage serves each cabal file and the deprecated versions of each package.

## Decision

- A new client reads `/package/{name}-{version}/{name}.cabal` and `/package/{name}/preferred` from Hackage.
- It maps Cabal licence names, such as `BSD3`, to SPDX ids. Unmapped text stays as written.
- A version in `deprecated-version` reads as yanked, so the maintenance check warns.
- The first GitHub link in `homepage` or `bug-reports` becomes the homepage for the Scorecard read.
- The glossary gains the term "cabal licence name".

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read the Hackage index tarball | Hundreds of megabytes for a few packages | Rejected |
| Read `/packages/deprecated.json` | One large list for every scan | Rejected |

## Consequences

- A deprecated version warns.
- A package that Hackage deprecates as a whole gives no warning.
