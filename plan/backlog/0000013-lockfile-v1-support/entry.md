---
title: "Backlog Entry: 0000013 - lockfile v1 support"
summary: "The parser rejects npm 6 lockfiles, so repos on lockfile v1 go unscanned."
status: "open"
priority: "medium"
theme: "lockfile-parsing"
---
# Backlog Entry: 0000013 - lockfile v1 support

**Source feature:** 0000001-scan-skeleton

**Source phase:** P4

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-12

---

## Problem

`parseLockfile` in `src/scanner/lib/lockfile.mjs` raises `LockfileError` for `lockfileVersion` 1. The scan lists those repos as skipped. See the Deferred section of the archived `scope.md`.

## Suggested Action

Walk the nested `dependencies` tree of a v1 lockfile and emit the same package version records.

## Why Deferred

The scope of 0000001-scan-skeleton deferred it. Most active repos use npm 7 or later.
