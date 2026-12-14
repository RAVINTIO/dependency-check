---
title: "Backlog Entry: 0000069 - Stackage snapshot read"
summary: "Packages from a Stack resolver snapshot get no record."
status: "open"
priority: "high"
theme: "ecosystem-checks"
---
# Backlog Entry: 0000069 - Stackage snapshot read

**Source feature:** 0000050-haskell

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-14

---

## Problem

`stack.yaml.lock` lists only extra dependencies. Most packages of a Stack project come from its resolver snapshot, which the scanner leaves unread. Their advisories go unseen. See ADR-0044 and R-129.

## Suggested Action

Fetch the snapshot file that the lockfile's `snapshots` entry names, check its SHA-256, and read its package pins as records.

## Why Deferred

The snapshot host needs a network fetch outside the current scan sources.
