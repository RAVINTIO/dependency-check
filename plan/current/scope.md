---
title: "Scope - name-traps"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.5.0"
---
# Scope - name-traps

**Feature:** 0000005-name-traps
**Version:** 0.5.0

## In Scope
- A popular names client that reads the npm-high-impact list as text once per run.
- A typosquat rule against the top 5,000 unscoped names.
- A dependency confusion rule for entries on another registry host.
- The `--no-public-lookup` flag and the `publicLookup` scan option.

## Out of Scope
- Scoped name tricks, such as `@foo/lodash`.
- Homoglyphs beyond ASCII. npm names hold lower-case ASCII only.
- Authenticated lookups on private registries.
- An availability target for a local CLI.

## Deferred
- None.
