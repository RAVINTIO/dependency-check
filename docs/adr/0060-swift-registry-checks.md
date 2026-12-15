---
title: "ADR 0060: Swift registry checks"
summary: "How the licence and maintenance checks serve Swift pins from the deps.dev project record."
status: "proposed"
component: "scanner"
version: "0.47.0"
---
# ADR-0060 - Swift registry checks

**Feature:** 0000063-swift-registry-checks
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T04:34:06Z

## Context

ADR-0038 reads `Package.resolved` and names each pin by its repo URL. The licence and maintenance checks skip Swift pins. deps.dev holds no Swift package system. Its project record for a GitHub repo lists a licence and a Scorecard.

## Decision

- A Swift client reads the deps.dev project of each `github.com/owner/repo` pin. It gives the project licence and the GitHub repo as the homepage.
- The client shares the deps.dev project client of the maintenance check, so one read serves both checks.
- The project client keeps the `license` string of a record when deps.dev lists one.
- A pin on another host gives no finding. A 404 gives no finding.
- `LICENCE_ECOSYSTEMS` gains Swift.
- The term "project record" enters the glossary.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read the GitHub licence API | Needs a token or spends the anonymous rate limit | Rejected |
| Read `Package.swift` at the pinned revision | Holds no licence | Rejected |
| A second deps.dev client for Swift | Doubles the project reads | Rejected |

## Consequences

- Swift pins on GitHub gain licence and maintenance findings, with one project read per repo per scan.
- The licence comes from the repo head, so it can differ from the pinned version.
