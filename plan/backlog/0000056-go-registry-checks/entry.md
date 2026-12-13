---
title: "Backlog Entry: 0000056 - Go registry checks"
summary: "Go modules get no licence or maintenance checks."
status: "open"
priority: "medium"
theme: "ecosystem-checks"
---
# Backlog Entry: 0000056 - Go registry checks

**Source feature:** 0000037-go

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-13

---

## Problem

The Go adapter feeds OSV, hash, and SBOM results only. The licence and maintenance checks read the npm registry, so they skip Go modules. See ADR-0031.

## Suggested Action

Read licences and repo links for Go modules from deps.dev, which serves the `go` system. Feed them to the licence and maintenance checks.

## Why Deferred

A deps.dev version client and its checks doubled the scope of row 0000037.
