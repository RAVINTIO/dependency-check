---
title: "Scope - capability-diff"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.10.0"
---
# Scope - capability-diff

**Feature:** 0000009-capability-diff
**Version:** 0.10.0

## In Scope
- A capability scan of JavaScript files in each tarball, in memory.
- A tarball summary cache shared with source diff.
- Rules for added capabilities and an oversized patch release.
- The `--no-capability-diff` flag.

## Out of Scope
- A full JavaScript parse, data flow, and reachability.
- Native binaries and WebAssembly.
- Releases over 365 days old.
- An availability target for a local CLI.

## Deferred
- None.
