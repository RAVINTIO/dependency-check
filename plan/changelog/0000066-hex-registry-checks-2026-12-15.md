# Changelog (0000066-hex-registry-checks, 15 Dec 2026)

**Feature:** Elixir registry checks
**Version:** 0.49.0
**PR:** [#56](https://github.com/RAVINTIO/dependency-check/pull/56). The north-star skill sets the link in its post-merge commit

## What changed

- The licence and maintenance checks serve Hex packages, from the hex.pm package API.
- A retired version warns.
- ADR-0062 records the design. Backlog entry 0000066 leaves the backlog.

## Why

Elixir packages got no licence or maintenance findings.

## Deviations

- None.

## Validation results

- Clean-clone `npm test`: 1506 passed, 0 failed.
- A live scan gave a retired warn and a licence warn on real packages.
- Security review: overall low, with no critical or high finding.
- `not-verifiable`: a live failed hex.pm read. A test covers it.

## Skipped phases

None
