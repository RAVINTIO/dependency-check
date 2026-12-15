---
title: "Scope - resolved-tree-hashes"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.51.0"
---
# Scope - resolved-tree-hashes

**Feature:** 0000071-resolved-tree-hashes
**Version:** 0.51.0

## In Scope
- Local jar hashes for `--maven` and `--sbt` records.

## Out of Scope
- Remote checksum reads from Maven Central.
- Downloads of jars the cache lacks.
- An availability target for a local CLI.

## Deferred
- None.
