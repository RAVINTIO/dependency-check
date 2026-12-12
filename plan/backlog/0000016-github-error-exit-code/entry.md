---
title: "Backlog Entry: 0000016 - Exit code for other GitHub errors"
summary: "A GitHub error that is neither auth nor rate limit stops the scan with exit 1, the code for a block."
status: "open"
priority: "medium"
theme: "scan-cli"
---
# Backlog Entry: 0000016 - Exit code for other GitHub errors

**Source feature:** 0000001-scan-skeleton

**Source phase:** P2

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-12

---

## Problem

REQ-004 defines exit codes 0 to 3 only. A `GitHubError` that is neither an `AuthError` nor a `RateLimitError` has no exit code. A 500 from the API is one example. A 403 for a repo without access is another. `runScan` in `src/scanner/lib/scan.mjs` lets that error propagate. `main` in `src/scanner/bin/dependency-check.mjs` rethrows it. Node then prints a stack trace and exits 1. Exit 1 also means "at least one block", so a script can't tell a failed scan from a risky one. One bad repo also stops the scan of every other repo.

## Suggested Action

Decide in an ADR whether a per-repo GitHub error skips that repo with a reason or stops the scan. Give a stopped scan its own exit code, such as 4, and a one-line message on stderr.

## Why Deferred

The REQ-004 contract names only the auth and rate limit exits. A new exit code needs its own design decision.
