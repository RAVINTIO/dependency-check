---
title: "Scope - pnpm-yarn-berry"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.16.0"
---
# Scope - pnpm-yarn-berry

**Feature:** 0000052-pnpm-yarn-berry
**Version:** 0.16.0

## In Scope
- A zero-dependency YAML subset reader.
- `pnpm-lock.yaml` in lockfile versions 5.x, 6.x, and 9.x, with every importer and every document.
- Yarn 2+ `yarn.lock` in `__metadata` versions 4 to 10.
- A 0-point info finding for the missing npm hash of a Yarn 2+ package.

## Out of Scope
- YAML anchors, aliases, tags, block scalars, and flow nodes over more than one line.
- Registry names from `.npmrc` or `.yarnrc.yml`.
- Bun lockfiles.
- Other ecosystems. Rows 0000036 to 0000051 add them.
- State between scans.
- An availability target for a local CLI.

## Deferred
- Yarn workspace manifests (backlog 0000053). Until a feature reads them, a Yarn workspace root marks no package dev. This blocks exact dev flags for Yarn workspace repos.
