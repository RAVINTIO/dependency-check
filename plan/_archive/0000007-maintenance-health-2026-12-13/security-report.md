# Security Report - maintenance-health

**Feature:** 0000007-maintenance-health
**Version:** 0.8.0

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model, live probes

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | integrity | scanner | The idle, sole maintainer, and low Scorecard points summed to 20 in `src/scanner/lib/checks/maintenance-health.mjs`. 17 of 121 live versions warned on weak signs alone, which hides real warns. | Cut idle to 5 points, so the weak signs sum to 15 | mitigated, test "keeps the weak signals together under the warn threshold" |
| S-002 | low | integrity | scanner | A Scorecard dated in the future never went stale. A future release date in the packument `time` map turned the idle rule off. | Treat a date after the scan time as invalid | mitigated, tests "ignores a Scorecard dated in the future" and "skips a release date in the future" |
| S-003 | low | integrity | scanner | A negative, inconclusive Scorecard of -1 gave 5 points. A score of 2.96 warned with the text `3 of 10, below 3`. | Ignore negative scores and compare the rounded score | mitigated, tests "ignores a negative, inconclusive Scorecard" and "compares the rounded Scorecard" |
| S-004 | low | privacy | scanner | deps.dev calls tell Google which GitHub repos a scan depends on. | Accept. The calls read public data and carry no token. | not mitigated, accepted |
| S-005 | low | availability | scanner | Node's `fetch` ignores `HTTPS_PROXY` unless `NODE_USE_ENV_PROXY=1` is set. Behind a proxy, every deps.dev call fails and each version gets an info finding. | Accept. The same holds for every feed, and the scan still finishes. | not mitigated, accepted |

Credential handling: the deps.dev client uses `osvFetch` with only an `Accept` header and a timeout signal. The live counting run saw 0 `Authorization` headers across 119 calls. `src/scanner/test/scan.test.mjs:1422` proves the GitHub fetch gets no deps.dev call.

Injection points:
- `src/scanner/lib/depsdev.mjs` lower-cases the owner and repo and checks each against `[a-z0-9_.-]+`. It rejects `.` and `..`, then encodes the path.
- Finding reasons carry constants, a rounded number, and an error kind that passes `/^[a-z-]+$/`.
- The registry cache keeps a deprecation boolean, so publisher text never reaches a report (R-055).

Data exposure: a 2 MB cap bounds each deps.dev body, by header and by streamed bytes.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner has no runtime or dev dependencies (ADR-0002) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Report flood (R-053) | Common weak signs | scanner | high | low | Weak signs sum to 15, under the threshold of 20 | none |
| Stale Scorecard (R-054) | deps.dev lag | scanner | high | low | Idle needs no release in 730 days. A Scorecard over 365 days old or in the future counts for nothing. | none |
| Hostile deprecation text (R-055) | Registry answer | scanner | low | medium | Boolean cache, constant reasons | none |
| deps.dev outage (R-056) | Service failure | scanner | low | low | One call per repo, 8 at once, run-wide stop, info findings | none |
| Token to deps.dev (R-057) | Wiring error | scanner | low | high | Feed fetch only, tested and counted live | none |

## Recommendations

1. Weigh publisher and maintainer changes in the reputation row, as this check counts maintainers only.
2. Consider the GitHub archived flag directly once a token is present, as the Scorecard can lag by months.
