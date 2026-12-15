# Changelog (0000055-pypi-registry-checks, 15 Dec 2026)

**Feature:** PyPI registry checks
**Version:** 0.40.0
**PR:** [#47](https://github.com/RAVINTIO/dependency-check/pull/47). The north-star skill sets the link in its post-merge commit

## What changed

- The licence and maintenance checks now serve PyPI packages, from the release data on `pypi.org`.
- A yanked PyPI release warns. A GitHub project URL gets the Scorecard checks.
- The PyPI adapter reads `pdm.lock` and `pylock.toml`, with hashes and direct names from `pyproject.toml`.
- ADR-0053 records the design. Backlog entry 0000055 leaves the backlog.

## Why

PyPI packages got no licence or maintenance findings, and PDM and PEP 751 lockfiles went unread.

## Deviations

- None.

## Validation results

- Clean-clone `npm test`: 1472 passed, 0 failed.
- Live scans read licence warns, a yanked warn, and hashed `pylock.toml` records.
- Security review: overall low, with no critical or high finding.
- `not-verifiable`: a live failed PyPI read. A test covers it.

## Skipped phases

None
