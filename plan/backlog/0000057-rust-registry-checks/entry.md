---
title: "Backlog Entry: 0000057 - Rust registry checks"
summary: "Rust crates get no licence, maintenance, or yanked checks."
status: "open"
priority: "medium"
theme: "ecosystem-checks"
---
# Backlog Entry: 0000057 - Rust registry checks

**Source feature:** 0000038-rust

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-13

---

## Problem

The crates.io adapter feeds OSV, hash, and SBOM results only. The licence and maintenance checks read the npm registry, so they skip Rust crates. See ADR-0032.

## Suggested Action

Read licences and repo links for crates from deps.dev, which serves the `cargo` system. Flag yanked versions. Feed them to the licence and maintenance checks.

## Why Deferred

A deps.dev version client and its checks doubled the scope of row 0000038.
