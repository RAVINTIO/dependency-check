---
title: "Verification Report - 0000115-redirect-version-gate"
summary: "Each acceptance criterion checked by unit tests, two live studies, and live check runs."
---
# Verification Report - 0000115-redirect-version-gate

## Setup

The agent ran the unit tests, the mutation tool, `young-tarball-study.mjs --package-gate` twice, the sibling study, and the real check on the study matches.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-179 AC-1: gate | Unit tests | verified | Blocks at version ages 7, 20, and 29 days with the package at 29 days. No block at 30 days |
| REQ-179 AC-2: live | Live studies | verified | Final rule: 1 of 819 young single-maintainer packages matches the study entry, and the production check blocks 0. All 44 siblings match, and 35 block |
| NFR-223: precision | Live study | verified | 0 benign blocks under the production entry rule |
| NFR-224: recall | Live check | verified with a note | 44 of 44 match. 9 siblings are now 30 or more days old, so the package gate passes them |

## Deviation

The first study matched 14 of 818 benign packages. The cause was a navigation pattern that took a variable named `location` for navigation. The row narrowed the pattern (U4) and reran the study.
