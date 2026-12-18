---
title: "Backlog Entry: 0000090 - PyPI registry identity"
summary: "A discovered-but-out-of-scope item deferred for pickup at a future discovery run."
status: "open"
priority: "high"
theme: "malware-detection"
---
# Backlog Entry: 0000090 - PyPI registry identity

**Source feature:** 0000089-malicious-corpus-audit

**Source phase:** P2

**Deferral source:** discovered mid-flight

**Date filed:** 2026-12-18

---

## Problem

The corpus audit missed all 5 PyPI packages once it set the advisory aside. These are `pyhrev99`, `asyn-scan`, `pysyshelper201`, `pyhrev201`, and `pyhrev200` (MAL-2026-21934, 21911, 22006, 22005, and 22004). PyPI answers 404 for each version. `IDENTITY_ECOSYSTEMS` in `src/scanner/lib/ecosystems.mjs` leaves out PyPI, so no check reports a removed version or a young package. The licence, maintenance, and reputation checks also stay silent on a 404.

## Suggested Action

Add PyPI to the registry identity check. Read release times from `pypi.org/pypi/{name}/json`, then block a version that PyPI doesn't list and warn on a young package. Rerun `test/fixtures/corpus/audit.mjs` to confirm.

## Why Deferred

Goal item 4 asks the agent to file each miss, not fix it. The fix changes check behaviour and needs its own design and ADR.
