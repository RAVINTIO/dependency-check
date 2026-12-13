---
title: "Scope - reputation"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.11.0"
---
# Scope - reputation

**Feature:** 0000010-reputation
**Version:** 0.11.0

## In Scope
- A search client for downloads and dependents, with a run cache.
- Rules for a download spike and unused popularity on packages under 365 days old.
- The `--no-reputation` flag.

## Out of Scope
- Daily download series from `api.npmjs.org`.
- Packages over 365 days old.
- GitHub stars and forks.
- An availability target for a local CLI.

## Deferred
- None.
