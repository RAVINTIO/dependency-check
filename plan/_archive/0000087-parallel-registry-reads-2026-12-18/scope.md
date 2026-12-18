---
title: "Scope - parallel-registry-reads"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.67.0"
---
# Scope - parallel-registry-reads

**Feature:** 0000087-parallel-registry-reads
**Version:** 0.67.0

## In Scope
- A per-host cap of 8 requests in flight.
- Parallel check prepare steps.
- Parallel package scoring with a stable report order.

## Out of Scope
- Parallel repos, as a GitHub rate limit stops the scan for all repos.
- A flag for the cap.
- An availability target for a local CLI.

## Deferred
- None.
