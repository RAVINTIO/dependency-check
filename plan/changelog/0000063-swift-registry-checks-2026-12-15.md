# Changelog (0000063-swift-registry-checks, 15 Dec 2026)

**Feature:** Swift registry checks
**Version:** 0.47.0
**PR:** [#54](https://github.com/RAVINTIO/dependency-check/pull/54). The north-star skill sets the link in its post-merge commit

## What changed

- The licence and maintenance checks serve Swift pins on GitHub, from the deps.dev project record.
- One project read per repo serves both checks.
- ADR-0060 records the design. Backlog entry 0000063 leaves the backlog.

## Why

Swift packages got no licence or maintenance findings.

## Deviations

- None.

## Validation results

- Clean-clone `npm test`: 1500 passed, 0 failed.
- A live scan gave a licence warn and a Scorecard warn on real repos.
- Security review: overall low, with no critical or high finding.
- `not-verifiable`: a live failed deps.dev read. A test covers it.

## Skipped phases

None
