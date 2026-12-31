---
title: "Verification Report - 0000125-campaign-fingerprints"
summary: "Each acceptance criterion checked by running the code against live npm packages and the benchmark."
---
# Verification Report - 0000125-campaign-fingerprints

## Setup

The agent ran the shape tool and the identity check from scratch scripts against live npm packages. It swept all 50 packages of the `stonebrook-amber` account and 20 popular packages. It ran the benchmark CLI, the new tests, the full suite in a clean clone, and the type check.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-188 AC-1: hash the shape | `campaign-shape.mjs` on live files, and tests | verified | `briarford-calcite` and `fernmere-quartz` use other hosts and give the seeded shape. A file under 30 tokens gives null |
| REQ-188 AC-2: block a young copy | Live identity check with the real clients, and tests | verified | `briarford-calcite` 1.0.0 got the campaign block at 100 points. `left-pad` got no finding. Tests cover an old package and a failed read |
| REQ-188 AC-3: score the rule | `node src/scanner/tools/benchmark.mjs --check` and a live sweep | verified | `campaign` precision 1, recall 1 over 3 samples. The sweep matched 50 of 50 siblings |
| NFR-241: safety | Code read and tests | verified | The shape uses the capped tokenizer. No package code runs |
| NFR-242: cost | Unit test | verified | A package 30 days old reads no tarball for this rule |

## Other checks

- Clean-clone `npm test`: 2352 passed, 0 failed. No baseline failures.
- `tsc -p jsconfig.json`: exit 0.
- 20 popular packages with 4522 files gave 0 matches.
