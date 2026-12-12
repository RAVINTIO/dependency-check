---
title: "Backlog Entry: 0000032 - workspace dependencies never direct"
summary: "The parser reads direct dependencies from the root entry only. A dependency that a workspace declares comes out as not direct."
status: "open"
priority: "low"
theme: "lockfile-parsing"
---
# Backlog Entry: 0000032 - workspace dependencies never direct

**Source feature:** 0000028-bug-hunt-round-5

**Source phase:** P0

**Deferral source:** scope

**Date filed:** 2026-12-12

---

## Problem

The parser reads direct dependencies from the root entry only. A dependency that a workspace declares comes out as not direct.

## Suggested Action

Read the dependency lists of each workspace entry that the root lists in `workspaces`.

## Why Deferred

It changes the `direct` field for many repos, so it is a feature, not a fix.
