---
title: "Backlog Entry: 0000029 - cancel unused response bodies"
summary: "fetchLockfile leaves the body of a 404 or failed response unread."
status: "open"
priority: "low"
theme: "network-clients"
---
# Backlog Entry: 0000029 - cancel unused response bodies

**Source feature:** 0000024-bug-hunt-round-1

**Source phase:** P2

**Deferral source:** review finding

**Date filed:** 2026-12-12

---

## Problem

`fetchLockfile` in `src/scanner/lib/github.mjs` never reads or cancels the body of a 404 or failed response. The socket stays open until garbage collection. The behaviour predates round 1.

## Suggested Action

Cancel the body on every path that does not read it. Check the OSV, EPSS, and KEV clients for the same gap.

## Why Deferred

Round 2 covers network clients and failure paths. This entry belongs there.
