---
title: "Backlog Entry: 0000058 - Ruby registry checks"
summary: "Ruby gems get no licence, maintenance, or yanked checks."
status: "open"
priority: "medium"
theme: "ecosystem-checks"
---
# Backlog Entry: 0000058 - Ruby registry checks

**Source feature:** 0000039-ruby

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-13

---

## Problem

The RubyGems adapter feeds OSV, hash, and SBOM results only. The licence and maintenance checks read the npm registry, so they skip Ruby gems. See ADR-0033.

## Suggested Action

Read licences and repo links for gems from the RubyGems API. Flag yanked versions. Feed them to the licence and maintenance checks.

## Why Deferred

A RubyGems client and its checks doubled the scope of row 0000039.
