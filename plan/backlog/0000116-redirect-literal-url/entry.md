---
title: "Backlog Entry: 0000116 - Redirect rule needs the URL at the navigation call"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "medium"
theme: "malware-detection"
---
# Backlog Entry: 0000116 - Redirect rule needs the URL at the navigation call

**Source feature:** 0000115-redirect-version-gate

**Source phase:** P2

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-25

---

## Problem

`redirectsPage` needs a navigation call and any outside URL in the same file. A bundled browser app can hold both with no link between them. `@temenosjs/better-auth@1.5.1` does this in `dist/index.js`. The block missed it only because the package has no `main`, and `entryCandidates` does not read `exports`.

## Proposed fix

Require the outside URL as the string argument of the navigation call or the assigned value. All 44 siblings of `stonebrook-amber` use that form. Then weigh reading `exports` in `entryCandidates`.
