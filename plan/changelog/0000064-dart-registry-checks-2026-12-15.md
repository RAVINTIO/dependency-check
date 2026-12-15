# Changelog (0000064-dart-registry-checks, 15 Dec 2026)

**Feature:** Dart registry checks
**Version:** 0.48.0
**PR:** [#55](https://github.com/RAVINTIO/dependency-check/pull/55). The north-star skill sets the link in its post-merge commit

## What changed

- The licence and maintenance checks serve hosted Dart packages, from the pub.dev package and score APIs.
- A discontinued package or a retracted version warns.
- ADR-0061 records the design. Backlog entry 0000064 leaves the backlog.

## Why

Dart packages got no licence or maintenance findings.

## Deviations

- None.

## Validation results

- Clean-clone `npm test`: 1503 passed, 0 failed.
- A live scan gave a discontinued warn and a licence warn on real packages.
- Security review: overall low, with no critical or high finding.
- `not-verifiable`: a live failed pub.dev read. A test covers it.

## Skipped phases

None
