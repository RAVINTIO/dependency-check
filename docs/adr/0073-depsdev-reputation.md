---
title: "ADR 0073: PyPI, Go, Java, and Swift reputation"
summary: "How PyPI, Maven, and NuGet packages take a reputation check from deps.dev dependents."
status: "proposed"
component: "scanner"
version: "0.59.0"
---
# ADR-0073 - PyPI, Go, Java, and Swift reputation

**Feature:** 0000079-depsdev-reputation
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T23:37:50Z

## Context

The spike and unused rules need download counts. No allowed host serves them for PyPI, Maven, or NuGet. deps.dev serves publish times and dependents.

## Decision

- A deps.dev stats client reads the earliest publish time, then the version dependents of a young package.
- A new rule warns at 5 points on a package under 91 days old with no dependents and no download data.
- PyPI, Maven, and NuGet join the reputation check.
- Go and Swift get no reputation check.
- The glossary gains the term "no-dependents rule".

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read PyPI downloads from pypistats.org | The scan network does not allow the host, and it covers PyPI only | Rejected |
| Warn on no dependents at any age under 365 days | Many internal libraries would warn | Rejected |
| Read Go dependents from pkg.go.dev | The host serves pages, not an API | Rejected |

## Consequences

- A new PyPI, Maven, or NuGet package that nothing uses warns.
- Go and Swift stay without a reputation check.
