---
title: "Verification Report - 0000113-redirect-sibling-check"
summary: "Each acceptance criterion checked by offline tests, a live study, and a live check run."
---
# Verification Report - 0000113-redirect-sibling-check

## Setup

The agent ran the offline tests, the live study for the account, and the real registry check on two packages.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-178 AC-1: classify | Unit tests | verified | 5 tests cover each verdict and the 7 and 30 day edges |
| REQ-178 AC-2: live result | Live run | verified | 44 packages: 8 `blocks-now`, 36 `match`, 0 `miss`, 0 `error` at 2026-12-25T02:20:59Z |
| NFR-221: safety | Review | verified | Bytes pass through `tarball.mjs` in memory, with a digest check |
| NFR-222: repeatability | Live run | verified | One command with the account name |

## Cross-check

The real check blocks `hazelbrook-quartz` at 80 points. It gives `stonebrook-amber` one warning of 20 points, as its version is 10 days old. Backlog entry 0000114 records the gap.
