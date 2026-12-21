---
title: "Verification Report - 0000109-young-npm-no-install-script"
summary: "Each acceptance criterion checked by unit tests, a live tarball read, and a mutation run."
---
# Verification Report - 0000109-young-npm-no-install-script

## Setup

The agent ran the clean-clone suite, the mutation runner on the changed modules, and a live read of the `stonebrook-amber@1.0.0` tarball.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-175 AC-1: block | Unit tests and live read | verified | Stub runs block at 80. The live summary lists `index.js` in `redirectFiles`, and `main` is `index.js` |
| REQ-175 AC-2: no block | Unit tests | verified | A failed read gives an info finding. An old package, an old version, 2 maintainers, or an install script reads no tarball |
| NFR-215: false positives | Study script | verified | 0 of 396 young single-maintainer packages matched |
| NFR-216: safety | Code read | verified | The check reads bytes through the tarball client and runs no package code |

## Notes

- npm lists `stonebrook-amber` as created on 2026-12-14. Its version may now sit past the 7-day gate, so a scan today may not block it. In its first week, the rule blocks it.
