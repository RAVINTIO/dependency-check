---
title: "Scope - ecosystem-adapters"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.14.0"
---
# Scope - ecosystem-adapters

**Feature:** 0000034-ecosystem-adapters
**Version:** 0.14.0

## In Scope
- An adapter registry with one npm adapter for `package-lock.json` versions 2 and 3.
- An `ecosystems` field on each check. Every current check lists npm.
- A lockfile search in the GitHub tree and in the `--path` folder, outside `node_modules`.
- A `lockfiles` list on each repo entry, and `ecosystem` and `lockfile` fields on each package.
- Workspace folder dependencies in the direct set.
- Exit code 4, the `unreadLockfiles` summary count, and the `--allow-skips` flag.

## Out of Scope
- Other npm lockfile forms. Row 0000035 adds them.
- Other ecosystems. Rows 0000036 to 0000051 add them.
- A flag that limits the search to some folders.
- An import read per lockfile folder. One read per repo serves every lockfile.
- State between scans.
- An availability target for a local CLI.

## Deferred
- None.
