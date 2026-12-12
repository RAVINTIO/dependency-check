---
title: "Scope - bug-hunt-round-2"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.3.2"
---
# Scope - bug-hunt-round-2

**Feature:** 0000025-bug-hunt-round-2
**Version:** 0.3.2

## In Scope
- The 16 confirmed bugs in `discovery.md`, and S-1, S-4, and S-5.
- Backlog 0000029, the unread failure bodies.
- A 50,000,000-byte cap on every JSON response body.
- Regression tests for each EDGE-OK case from the hunt.

## Out of Scope
- EPSS paging by `total`. FIRST returns every asked CVE in one page today.
- A shared EPSS request across concurrent lookups. The scanner scans repos one after another.
- Rejecting an OSV record whose id differs from the requested id. ADR-0005 keeps the requested id.
- Lockfile version 1 (backlog 0000013) and report file mode (backlog 0000015).

## Deferred
- None.
