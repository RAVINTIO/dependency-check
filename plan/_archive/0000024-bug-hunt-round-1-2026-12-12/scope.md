---
title: "Scope - bug-hunt-round-1"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.3.0"
---
# Scope - bug-hunt-round-1

**Feature:** 0000024-bug-hunt-round-1
**Version:** 0.3.1

## In Scope
- The 14 confirmed bugs in `discovery.md`.
- Backlog 0000017, the GitHub lockfile body cap.
- Regression tests for each EDGE-OK case from the hunt.

## Out of Scope
- Lockfile version 1. Backlog 0000013 holds it.
- Report file mode. Backlog 0000015 holds it.
- Loose semver forms such as `=1.0.0` and `01.0.0`. npm writes neither into a lockfile.
- Lowercase CVE aliases. OSV writes CVE ids in upper case.
- An availability target for a local CLI.

## Deferred
- None.
