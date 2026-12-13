---
title: "Backlog Entry: 0000054 - pnpm 11 lockfile"
summary: "A pnpm 11 lockfile, version 13.0, reads as unread, so the run exits 4."
status: "done"
priority: "high"
theme: "lockfile-parsing"
---
# Backlog Entry: 0000054 - pnpm 11 lockfile

**Source feature:** 0000052-pnpm-yarn-berry

**Source phase:** P2

**Deferral source:** discovered during implementation

**Date filed:** 2026-12-13

---

## Problem

pnpm 11 writes `lockfileVersion` 13.0. Its project document holds `projects` in place of `importers`, and `catalog:` specifiers. The YAML reader reads it, but the pnpm parser refuses the version, so the run exits 4.

## Suggested Action

Map `projects` and their specifiers onto the importer rules. Read the `packages` entries, which hold `integrity` and `dependencies` directly. Test against the `pnpm/pnpm` lockfile.

## Why Deferred

The format came out after the row's design. Its version map needs its own discovery.
