---
title: "Backlog Entry: 0000063 - Swift registry checks"
summary: "Swift packages get no licence or maintenance checks."
status: "open"
priority: "medium"
theme: "ecosystem-checks"
---
# Backlog Entry: 0000063 - Swift registry checks

**Source feature:** 0000044-swift

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-14

---

## Problem

The SwiftURL adapter feeds OSV, hash, and SBOM results only. The licence and maintenance checks read the npm registry, so they skip Swift packages. See ADR-0038.

## Suggested Action

Read licences and activity from each pin repo on GitHub. Feed them to the licence and maintenance checks.

## Why Deferred

A GitHub repo client for pins doubled the scope of row 0000044.
