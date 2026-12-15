# Changelog (0000056-go-registry-checks, 15 Dec 2026)

**Feature:** Go registry checks
**Version:** 0.41.0
**PR:** [#48](https://github.com/RAVINTIO/dependency-check/pull/48). The north-star skill sets the link in its post-merge commit

## What changed

- The licence and maintenance checks now serve Go modules, from the deps.dev version data.
- A deprecated Go module version warns. A GitHub source repo gets the Scorecard checks.
- Both checks take a map of release-data clients by ecosystem. PyPI and Go share it.
- ADR-0054 records the design. Backlog entry 0000056 leaves the backlog.

## Why

Go modules got no licence or maintenance findings.

## Deviations

- None.

## Validation results

- Clean-clone `npm test`: 1476 passed, 0 failed.
- A live scan gave a licence review warn and a deprecated warn on real modules.
- Security review: overall low, with no critical or high finding.
- `not-verifiable`: a live failed deps.dev read. A test covers it.

## Skipped phases

None
