---
title: "Backlog Entry: 0000021 - OSV record fetch limit"
summary: "The check fetches every advisory record of a repo at once, with no limit on parallel calls."
status: "open"
priority: "low"
theme: "vulnerabilities"
---
# Backlog Entry: 0000021 - OSV record fetch limit

**Source feature:** 0000002-known-vulnerabilities

**Source phase:** P3

**Deferral source:** tech debt

**Date filed:** 2026-12-12

---

## Problem

`prepare` in `src/scanner/lib/checks/known-vulnerability.mjs` calls `getVuln` for every advisory id through one `Promise.all`. A repo with hundreds of advisories sends hundreds of parallel calls to OSV. If OSV refuses some of them, every package version in that repo gets the unavailable warning. Security finding S-003 accepted the risk.

## Suggested Action

Cap parallel record fetches, for example at 8, with a small worker pool in the OSV client.

## Why Deferred

Low severity. Live runs fetched 7 records in under 1 second, and no refusal showed.
