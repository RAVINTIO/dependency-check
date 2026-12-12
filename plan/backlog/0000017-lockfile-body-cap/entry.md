---
title: "Backlog Entry: 0000017 - lockfile body cap"
summary: "The client reads the whole lockfile response before the parser checks its size."
status: "open"
priority: "low"
theme: "scan-cli"
---
# Backlog Entry: 0000017 - lockfile body cap

**Source feature:** 0000001-scan-skeleton

**Source phase:** P3

**Deferral source:** tech debt

**Date filed:** 2026-12-12

---

## Problem

`fetchLockfile` in `src/scanner/lib/github.mjs` calls `response.text()` before `parseLockfile` checks the 50,000,000-character cap. Security finding S-004 accepted the risk, because GitHub caps raw content at 100 MB.

## Suggested Action

Stream the body and stop at the cap.

## Why Deferred

Low severity while the scanner reads only from GitHub.
