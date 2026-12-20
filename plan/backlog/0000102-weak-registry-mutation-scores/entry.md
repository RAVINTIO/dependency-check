---
title: "Backlog Entry: 0000102 - Weak mutation scores in four registry clients"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "medium"
theme: "test-quality"
---
# Backlog Entry: 0000102 - Weak mutation scores in four registry clients

**Source feature:** 0000099-shared-http-client

**Source phase:** P2

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-20

---

## Problem

The mutation runner scored four registry clients below 85% during the shared GET move:

| Module | Score |
|--------|-------|
| `pypi-info.mjs` | 63.6% |
| `cran-info.mjs` | 73.5% |
| `rubygems-info.mjs` | 80.0% |
| `depsdev-versions.mjs` | 83.3% |

## Proposed fix

Write exact tests that kill the survivors, as row 0000098 did for fourteen other modules.
