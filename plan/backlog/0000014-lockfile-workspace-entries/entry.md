---
title: "Backlog Entry: 0000014 - lockfile workspace and alias entries"
summary: "The lockfile parser emits workspace entries at depth 0, fails on null entries, and misses aliased direct packages."
status: "open"
priority: "medium"
theme: "lockfile-parsing"
---
# Backlog Entry: 0000014 - lockfile workspace and alias entries

**Source feature:** 0000001-scan-skeleton

**Source phase:** P2

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-12

---

## Problem

`parseLockfile` in `src/scanner/lib/lockfile.mjs` follows the REQ-002 contract. Three lockfile shapes fall outside it.

- A workspace lockfile holds entries such as `packages/local-lib` with a `version` and no `node_modules/` segment. The parser emits them with depth 0. The scanner data contract requires depth 1 or more. The scanner would also score local code as a registry package.
- An entry whose value is `null` or not an object raises a `TypeError`, not a `LockfileError`. The scan then can't mark the repo as skipped with a reason.
- An npm alias such as `"alias": "npm:real-name@^1"` stores `name: "real-name"` in the entry. The root lists `alias`, so the parser marks the package as not direct.

## Suggested Action

Skip entries whose path has no `node_modules/` segment. Raise `LockfileError` on a non-object entry. Match `direct` against the path-derived name.

## Why Deferred

The REQ-002 contract fixes the record shape that other modules depend on. Each change alters that contract and needs a requirement update.
