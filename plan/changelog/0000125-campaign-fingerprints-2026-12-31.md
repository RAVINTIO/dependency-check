# Changelog (0000125-campaign-fingerprints, 31 DEC 2026)

**Feature:** Campaign fingerprints
**Version:** 0.97.0
**PR:** pending. The north-star skill sets the link in its post-merge commit

## What changed
- `codeShape` hashes a code file's tokens with literals masked. `campaigns.json` seeds 5 `stonebrook-amber` shapes.
- The identity check blocks at 100 an npm version under 30 days old whose tarball holds a seeded shape.
- `tools/campaign-shape.mjs` prints the shape of a file to seed it.
- The benchmark scores a `campaign` rule with 2 new samples.

## Why
Each campaign copy changes its name and host. The code stays the same, so the shape blocks the next copy on day 0 (ADR-0108).

## Deviations
- The seed list gained a third live shape after a sweep matched 41 of 50 siblings. The sweep then matched 50 of 50.

## Validation results
- Clean-clone `npm test`: 2352 passed, 0 failed. Benchmark: 5 rules at precision 1 and recall 1.
- 20 popular packages gave 0 matches.

## Skipped phases
None
