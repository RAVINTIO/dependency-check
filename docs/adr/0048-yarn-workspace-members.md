---
title: "ADR 0048: Yarn workspace members"
summary: "How the scanner reads classic Yarn workspace members to set direct and dev flags."
status: "proposed"
component: "scanner"
version: "0.35.0"
---
# ADR-0048 - Yarn workspace members

**Feature:** 0000053-yarn-workspace-manifests
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T03:26:43Z

## Context

A classic `yarn.lock` holds no workspace entries. ADR-0027 left dev flags unknown for a workspace root and added a note. Each member's `package.json` names its own dependencies. A GitHub scan already holds every tree path.

## Decision

- `parseManifest` keeps the workspace globs and the package name.
- A segment matcher expands the globs over the repo's `package.json` paths below the lockfile folder. It supports `*`, `**`, and `!`, and builds no regex from input.
- The scan reads at most 500 members and merges their fields into the root manifest.
- Only a full read clears the workspace flag. Any failure keeps the ADR-0027 fallback.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Read every `package.json` in the repo | No glob logic, but reads packages outside the workspace | Rejected |
| Clear the flag on a partial read | More dev flags, but a missed member could mark a runtime package dev | Rejected |

## Consequences

- Workspace members' dependencies read direct, and dev-only packages read dev.
- A workspace repo spends one contents call per member.
