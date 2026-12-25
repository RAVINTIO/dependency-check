# Changelog (0000112-shared-baseline-red-marker, 25 Dec 2026)

**Feature:** Shared baseline RED marker
**Version:** 0.86.0
**PR:** [#104](https://github.com/RAVINTIO/dependency-check/pull/104). The north-star skill sets the link in its post-merge commit

## What changed

- `build-log-mark.mjs RED U1,U2 --shared` writes one RED line for parallel subagent units that share a baseline run.
- `build-log-check.mjs` accepts that line only when each unit logs a `subagent` Done line and the concurrency plan puts every unit in one batch.
- Six pack tests cover the mark script and check 11.

## Why

The human asked to close backlog 0000111. Row 0000108 needed a human-approved exception for one baseline run over five subagent units (ADR-0100).

## Deviations

None.

## Validation results

- Clean-clone `npm test`: 2245 passed, 0 failed. Pack suite: 279 passed, 0 failed.
- Every archived build log keeps its check result.
- Security review: one informational finding, accepted.

## Skipped phases

None
