# Changelog (0000094-swift-live-fixtures, 19 Dec 2026)

**Feature:** Swift live fixtures
**Version:** 0.72.0
**PR:** [#85](https://github.com/RAVINTIO/dependency-check/pull/85). The north-star skill sets the link in its post-merge commit

## What changed

- The Swift stats client reads deps.dev when its GitHub read fails. Stars and forks come from the deps.dev project, and the earliest Go publish time stands in for the age.
- `record-swift.mjs` records live deps.dev reads for 3 Swift repos. `swift-live-fixtures.test.mjs` replays them offline.
- ADR-0089 records the design and supersedes the Swift part of ADR-0084.

## Why

Goal item 3 of the north star asks for live Swift reads from a reachable source. This session can't read the GitHub API, but deps.dev answers live.

## Deviations

None.

## Validation results

- Clean-clone `npm test`: 1614 passed, 0 failed.
- With GitHub answering 403, the live client gave deps.dev stats for `swift-nio`. The previous code rejected.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
