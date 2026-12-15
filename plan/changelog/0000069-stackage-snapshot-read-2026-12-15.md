# Changelog (0000069-stackage-snapshot-read, 15 Dec 2026)

**Feature:** Stackage snapshot read
**Version:** 0.34.0
**PR:** [#41](https://github.com/RAVINTIO/dependency-check/pull/41). The north-star skill sets the link in its post-merge commit

## What changed

- A Stack lockfile now reads `package.yaml` beside it, and its direct names read direct.
- The scan fetches the pinned Stackage snapshot and checks its size and SHA-256. Direct names outside the extra-deps take their snapshot versions.
- `docs/haskell-packages.md` lists the rules. ADR-0047 records the design. Backlog entry 0000069 leaves the backlog.

## Why

A Stack project takes most packages from its snapshot, and those packages got no record.

## Deviations

- The row records direct names only. A snapshot lists every curated package, and no Stack file lists the transitive set.

## Validation results

- Clean-clone `npm test`: 1434 passed, 0 failed.
- A live scan of the Stack project gave 70 records, 55 direct, from its live snapshot.
- Security review: overall low, with no critical or high finding.
- `not-verifiable`: a GitHub-mode scan, as the session proxy refuses GitHub repo reads.

## Skipped phases

None
