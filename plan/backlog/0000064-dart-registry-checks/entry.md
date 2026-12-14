---
title: "Backlog Entry: 0000064 - Dart registry checks"
summary: "Dart packages get no licence or maintenance checks."
status: "open"
priority: "medium"
theme: "ecosystem-checks"
---
# Backlog Entry: 0000064 - Dart registry checks

**Source feature:** 0000045-dart

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-14

---

## Problem

The Pub adapter feeds OSV, hash, policy, and SBOM results only. The licence and maintenance checks read the npm registry, so they skip Dart packages. See ADR-0039.

## Suggested Action

Read licences and publish dates from the pub.dev API. Feed them to the licence and maintenance checks.

## Why Deferred

A pub.dev client doubled the scope of row 0000045.
