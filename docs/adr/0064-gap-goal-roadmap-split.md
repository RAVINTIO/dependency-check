---
title: "ADR 0064: Gap goal roadmap split"
summary: "How the agent split the gap-closing goal into roadmap rows."
status: "accepted"
component: "scanner"
version: "0.50.0"
---
# ADR-0064 - Gap goal roadmap split

**Feature:** none (roadmap)
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T22:52:44Z

## Context

The human set four goals at once. Each registry row of the backlog goal left reputation and identity checks out of scope. Resolved Maven and sbt trees carry no hash. Private Dart and Elixir packages can take public data. Four ecosystems still lack licence and maintenance checks.

## Decision

- Hashes and private hosts come first. Each is small and fixes wrong or missing data in reports.
- The licence and maintenance rows follow, one per data source: Actions, CRAN with Bioconductor, and Hackage.
- Reputation comes last, in four rows grouped by registry API. deps.dev dependent counts serve the ecosystems with no download data.
- A row whose source holds no usable data closes with a recorded reason.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| One reputation row per ecosystem | Eleven rows with much shared code | Rejected |
| One reputation row for all ecosystems | Too large to ship and verify in one run | Rejected |
| Reputation first | Larger rows would delay the data fixes | Rejected |

## Consequences

- Nine rows, from 0000071 to 0000079, at orders 56 to 64.
