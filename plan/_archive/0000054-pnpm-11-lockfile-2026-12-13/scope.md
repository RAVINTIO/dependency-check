---
title: "Scope - pnpm-11-lockfile"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.17.0"
---
# Scope - pnpm-11-lockfile

**Feature:** 0000054-pnpm-11-lockfile
**Version:** 0.17.0

## In Scope
- `pnpm-lock.yaml` documents with `lockfileVersion` 13.x.
- Catalog references, plain versions, and `npm:` aliases in project values.

## Out of Scope
- Bun lockfiles.
- Workspace, link, and runtime values, which name no registry package.
- An availability target for a local CLI.

## Deferred
- Nothing deferred.
