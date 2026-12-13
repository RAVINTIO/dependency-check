# Changelog (0000007-maintenance-health, 13 Dec 2026)

**Feature:** Maintenance health
**Version:** 0.8.0
**PR:** [#13](https://github.com/RAVINTIO/dependency-check/pull/13). The north-star skill sets the link in its post-merge commit

## What changed

- A deps.dev client reads the OpenSSF Scorecard of each GitHub repo once per run, through the feed fetch with no token.
- The registry slim cache keeps a deprecation mark per version and the package's maintainer count. It never keeps the deprecation text.
- The `maintenance-health` check warns with 30 points on a deprecated version or an archived repo.
- An idle repo with no release in 730 days, a sole maintainer, and a Scorecard below 3 each add 5 points.
- A Scorecard over 365 days old or dated in the future counts for nothing.
- A deps.dev outage gives each version with a GitHub repo a 0-point info finding and stops later calls.
- A maintenance check reference holds the rules. ADR-0019 records them.

## Why

An abandoned or deprecated package gets no security fixes, and its unused accounts invite takeover. The north star asks the scanner to weigh maintenance health.

## Deviations

- The idle rule started at 10 points. A live scan of 121 versions put 17 finished micro-packages at exactly 20, so they warned on weak signs alone.
- Idle fell to 5 points. The 3 weak signs sum to 15, under the threshold, as the design intended. Warns fell from 29 to 14.
- The review found 3 nits: future dates, a negative Scorecard, and a rounded score that read `3 of 10, below 3`. Each has a test and a fix.
- The rules went into a separate `docs/maintenance-checks.md`, as the check reference sits near its word limit.

## Validation results

- Clean-clone `npm test`: 951 passed, 0 failed.
- A live scan warned left-pad, request, uuid 3, and har-validator as deprecated, and left-pad, is-even, and is-odd as archived.
- 119 live deps.dev calls for 119 repos carried 0 `Authorization` headers. A forced outage sent 8 calls, then stopped.
- Security review: 0 critical, 0 high. 1 medium, mitigated.
- `not-verifiable` live: a stale Scorecard, as deps.dev dated every sampled one 2026-08-24.

## Skipped phases

None
