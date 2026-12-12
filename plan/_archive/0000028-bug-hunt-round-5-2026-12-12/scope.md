---
title: "Scope - bug-hunt-round-5"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.3.5"
---
# Scope - bug-hunt-round-5

**Feature:** 0000028-bug-hunt-round-5
**Version:** 0.3.5

## In Scope
- E-1 to E-5 and D-1 to D-6 from `discovery.md`. E-5 and D-1 share one fix, and so do E-2 and D-4.
- Regression tests for each EDGE-OK case from the hunt.

## Out of Scope
- E-6: an `info` label on a weighted LOW advisory. The decision follows the points, as the usage doc says.
- E-7: exit 0 when every repo skips (backlog 0000031).
- E-8: workspace dependencies as direct (backlog 0000032).
- D-7: ADR-0014 records the third rate limit form, and the usage doc already covers it.
- Lockfile version 1 (backlog 0000013) and shrinkwrap support (backlog 0000030).

## Deferred
- None.
