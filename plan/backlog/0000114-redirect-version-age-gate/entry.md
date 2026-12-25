---
title: "Backlog Entry: 0000114 - Redirect block after the version age gate"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "high"
theme: "malware-detection"
---
# Backlog Entry: 0000114 - Redirect block after the version age gate

**Source feature:** 0000113-redirect-sibling-check

**Source phase:** P2

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-25

---

## Problem

The young redirect block of ADR-0099 needs a version under 7 days old. On 2026-12-25, 36 of the 44 sibling packages carried the redirect signal but sat past that gate. `stonebrook-amber`, at 10 days old, now gets one warning of 20 points and no block.

## Proposed fix

Weigh a block on the redirect signal for any package under 30 days old with 1 maintainer, whatever the version age. Rerun `young-tarball-study.mjs` with the wider gate to measure false positives before the change.
