# Changelog (0000079-depsdev-reputation, 15 Dec 2026)

**Feature:** PyPI, Go, Java, and Swift reputation
**Version:** 0.59.0
**PR:** [#67](https://github.com/RAVINTIO/dependency-check/pull/67). The north-star skill sets the link in its post-merge commit

## What changed

- A deps.dev stats client reads the first publish time and version dependents of PyPI and Maven packages.
- `reputation` gains a rule. A package 90 days old or less, with no download data and no dependents, warns at 5 points.
- PyPI and Maven join the reputation check. Gradle and sbt records use the Maven ecosystem, so they gain it too.
- ADR-0073 records the design.

## Why

No allowed host serves PyPI or Maven downloads, so these packages had no reputation check.

## Deviations

- NuGet and Go get no reputation check. A live read showed that deps.dev serves no dependents for them.
- Swift gets no reputation check, as deps.dev holds no Swift packages.

## Validation results

- Clean-clone `npm test`: 1536 passed, 0 failed.
- A live scan of real PyPI packages gave no reputation finding. A live read returned 2147 dependents for `requests`.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
