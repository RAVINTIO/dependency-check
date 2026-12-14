---
title: "Backlog Entry: 0000060 - .NET registry checks"
summary: ".NET packages get no licence, maintenance, or deprecated checks."
status: "open"
priority: "medium"
theme: "ecosystem-checks"
---
# Backlog Entry: 0000060 - .NET registry checks

**Source feature:** 0000041-dotnet

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-13

---

## Problem

The NuGet adapter feeds OSV, hash, and SBOM results only. The licence and maintenance checks read the npm registry, so they skip .NET packages. See ADR-0035.

## Suggested Action

Read licences, repo links, and deprecation from the NuGet API. Feed them to the licence and maintenance checks.

## Why Deferred

A NuGet client and its checks doubled the scope of row 0000041.
