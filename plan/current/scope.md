---
title: "Scope - stackage-snapshot-read"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.34.0"
---
# Scope - stackage-snapshot-read

**Feature:** 0000069-stackage-snapshot-read
**Version:** 0.34.0

## In Scope
- Direct names from `package.yaml`, with snapshot versions from a verified snapshot.

## Out of Scope
- Transitive snapshot packages, `.cabal` files, and other snapshot hosts.
- An availability target for a local CLI.

## Deferred
- None.
