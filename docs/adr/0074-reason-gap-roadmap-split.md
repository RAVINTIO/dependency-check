---
title: "ADR 0074: Reason-gap roadmap split"
summary: "How the agent split the reason-gap goal into roadmap rows."
status: "accepted"
component: "scanner"
version: "0.59.0"
---
# ADR-0074 - Reason-gap roadmap split

**Feature:** none (roadmap)
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-16T21:06:06Z

## Context

The human set four goals at once. Each goal reopens a gap that the gap-closing goal closed with a reason. Two goals need hosts that the scan network does not yet allow: `pypistats.org`, `azuresearch-usnc.nuget.org`, and `cran.r-project.org`.

## Decision

- Rows that need no new host come first: Maven Central checksums, then Go and Swift reputation.
- Rows that need a new host come last, so the human has time to allow each host.
- A row whose source stays blocked or holds no usable data closes with a recorded reason.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Goal order as the human listed it | The downloads row would block first on a host change | Rejected |
| One row per ecosystem for downloads | PyPI and NuGet share the reputation rules, and RubyGems and pub may close with a reason | Rejected |

## Consequences

- Four rows, from 0000080 to 0000083, at orders 65 to 68.
