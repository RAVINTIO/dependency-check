---
title: "Scope - live-fixture-verification"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.68.0"
---
# Scope - live-fixture-verification

**Feature:** 0000088-live-fixture-verification
**Version:** 0.68.0

## In Scope
- The Go recorder script, its fixture, and the replay test.

## Out of Scope
- Swift fixtures, as `api.github.com` answers 403 from this session.
- Live reads inside `npm test`.
- An availability target for a local CLI.

## Deferred
- None.
