---
title: "Backlog Entry: 0000066 - Hex registry checks"
summary: "Elixir packages get no licence or maintenance checks."
status: "open"
priority: "medium"
theme: "ecosystem-checks"
---
# Backlog Entry: 0000066 - Hex registry checks

**Source feature:** 0000047-elixir

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-14

---

## Problem

The Hex adapter feeds OSV, hash, and SBOM results only. The licence and maintenance checks read the npm registry, so they skip Elixir packages. See ADR-0041.

## Suggested Action

Read licences and publish dates from the hex.pm API. Feed them to the licence and maintenance checks.

## Why Deferred

A hex.pm client doubled the scope of row 0000047.
