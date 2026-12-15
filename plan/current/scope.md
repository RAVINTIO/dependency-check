---
title: "Scope - yarn-workspace-manifests"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.35.0"
---
# Scope - yarn-workspace-manifests

**Feature:** 0000053-yarn-workspace-manifests
**Version:** 0.35.0

## In Scope
- Classic Yarn workspace members below the lockfile folder, up to 500.

## Out of Scope
- Yarn 2+, pnpm, and nested workspaces.
- An availability target for a local CLI.

## Deferred
- None.
