---
title: "Scope - bug-hunt-round-4"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.3.4"
---
# Scope - bug-hunt-round-4

**Feature:** 0000027-bug-hunt-round-4
**Version:** 0.3.4

## In Scope
- The 9 confirmed bugs in `discovery.md`, R-1 to R-5 and C-1 to C-4.
- Backlog 0000015, report file mode, as R-5.
- Regression tests for each EDGE-OK case from the hunt.

## Out of Scope
- Reading `npm-shrinkwrap.json` (C-5, backlog 0000030). It changes which file the scan reads.
- `--help` and `--version` flags. The usage doc names neither one.
- A non-zero exit for a local scan that skips its folder. The report names the skip reason.
- Lockfile version 1 (backlog 0000013).

## Deferred
- None.
