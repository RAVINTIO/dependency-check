# Changelog (0000057-rust-registry-checks, 15 Dec 2026)

**Feature:** Rust registry checks
**Version:** 0.42.0
**PR:** [#49](https://github.com/RAVINTIO/dependency-check/pull/49). The north-star skill sets the link in its post-merge commit

## What changed

- The licence and maintenance checks now serve crates, from the deps.dev `cargo` version data.
- A yanked crate version warns. A GitHub source repo gets the Scorecard checks.
- `releaseInfoClients` in `scan.mjs` builds the release-data clients for PyPI, Go, and Cargo.
- ADR-0055 records the design. Backlog entry 0000057 leaves the backlog.

## Why

Crates got no licence or maintenance findings.

## Deviations

- None.

## Validation results

- Clean-clone `npm test`: 1479 passed, 0 failed.
- A live scan gave a yanked warn and a licence warn on real crates.
- Security review: overall low, with no critical or high finding.
- `not-verifiable`: a live failed deps.dev read. A test covers it.

## Skipped phases

None
