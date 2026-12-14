---
title: "Backlog Entry: 0000070 - vcpkg baseline resolution"
summary: "vcpkg ports with no override read a baseline label, not a port version."
status: "open"
priority: "medium"
theme: "ecosystem-checks"
---
# Backlog Entry: 0000070 - vcpkg baseline resolution

**Source feature:** 0000051-cpp-inventory

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-14

---

## Problem

A `vcpkg.json` dependency with no override or minimum takes its version from the `builtin-baseline` commit. The record reads a `baseline-` label, so the SBOM holds no port version. See ADR-0045 and R-131.

## Suggested Action

Fetch `versions/baseline.json` from the vcpkg repo at the baseline commit, and read each port's version from it. Cache it per commit.

## Why Deferred

The baseline file is large, and one fetch per baseline adds a network read to each scan.
