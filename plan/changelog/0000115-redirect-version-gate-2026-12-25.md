# Changelog (0000115-redirect-version-gate, 25 Dec 2026)

**Feature:** Wider redirect gate
**Version:** 0.88.0
**PR:** [#107](https://github.com/RAVINTIO/dependency-check/pull/107). The north-star skill sets the link in its post-merge commit

## What changed

- The young redirect block applies at any version age while the package is under 30 days old with 1 maintainer.
- `redirectsPage` no longer counts a variable or property named `location`. A plain `location =` assignment needs a global such as `window`.
- A `www.w3.org` XML namespace no longer counts as an outside URL.
- `young-tarball-study.mjs --package-gate` samples packages at any version age, 8 reads at a time.

## Why

The human chose backlog 0000114. 36 of 44 malicious siblings passed with a warning past the 7-day version gate (ADR-0101).

## Deviations

- The first study found 14 false matches. The row added the pattern fix (U4) and reran the study.

## Validation results

- Clean-clone `npm test`: 2252 passed, 0 failed.
- Final study: 1 of 819 matches, and the production check blocks 0 of them. All 44 siblings match.
- Security review: two accepted findings. Backlog 0000116 tracks one of them.

## Skipped phases

None
