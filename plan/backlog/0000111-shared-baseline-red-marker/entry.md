---
title: "Backlog Entry: 0000111 - Shared baseline RED marker"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "medium"
theme: "pipeline"
---
# Backlog Entry: 0000111 - Shared baseline RED marker

**Source feature:** 0000108-registry-client-mutation

**Source phase:** P4

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-21

---

## Problem

`build-log-check.mjs` flags three or more units that share one RED time. One baseline run can prove RED for several parallel subagent units. Row 0000108 needed a human-approved exception for that case.

## Proposed fix

Accept one marker such as `RED: U1, U2, U3 (baseline run, <time>)`. Allow it only for `subagent`-tier units in the same batch of the concurrency plan. Inline units that share a time still fail. Add tests for both cases.
