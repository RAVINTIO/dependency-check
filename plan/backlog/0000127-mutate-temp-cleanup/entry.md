---
title: "Backlog Entry: 0000127 - Mutate test temp cleanup race"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "low"
theme: "test-stability"
---
# Backlog Entry: 0000127 - Mutate test temp cleanup race

**Source feature:** 0000121-obfuscated-install

**Source phase:** P3

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-31

---

## Problem

The test "names a failing test file before mutation" in `src/scanner/test/mutate.test.mjs` failed once in a clean clone. The cleanup threw `ENOTEMPTY` on its temp folder. It passed on 3 reruns and on a second clean-clone run.

## Suggested Action

Remove the fixture folder with `rm(dir, { recursive: true, force: true, maxRetries: 3 })`, or wait for each child process before cleanup.

## Why Deferred

The failure is in the mutation runner tests, outside this feature's scope.
