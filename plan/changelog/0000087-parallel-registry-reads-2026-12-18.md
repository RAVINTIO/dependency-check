# Changelog (0000087-parallel-registry-reads, 18 Dec 2026)

**Feature:** Parallel registry reads
**Version:** 0.67.0
**PR:** [#78](https://github.com/RAVINTIO/dependency-check/pull/78). The north-star skill sets the link in its post-merge commit

## What changed

- A new `limitPerHost` fetch wrapper keeps at most 8 requests in flight per host. `runScan` wraps its feed and GitHub fetches with it.
- Check prepare steps now start together.
- Packages score up to 8 at a time. The report keeps the lockfile order, and each package runs its checks in order.
- ADR-0083 records the design.

## Why

Goal item 3 of the north star asks for parallel registry reads with per-host limits.

## Deviations

- `score.test.mjs` asserted that prepare steps run in order. No real check reads another check's context during prepare, so the test now asserts the parallel contract.

## Validation results

- Clean-clone `npm test`: 1576 passed, 0 failed.
- 7 live scans per build of a 30-package lockfile: the median fell from 1877 ms to 1203 ms, with the same reads and decisions.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
