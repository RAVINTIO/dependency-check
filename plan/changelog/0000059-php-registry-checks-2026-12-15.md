# Changelog (0000059-php-registry-checks, 15 Dec 2026)

**Feature:** PHP registry checks
**Version:** 0.44.0
**PR:** [#51](https://github.com/RAVINTIO/dependency-check/pull/51). The north-star skill sets the link in its post-merge commit

## What changed

- The licence check now judges each `composer.lock` licence, with no request.
- The maintenance check reads Packagist metadata. An abandoned package warns, and a GitHub source repo gets the Scorecard checks.
- Packages from private hosts get no Packagist request.
- ADR-0057 records the design. Backlog entry 0000059 leaves the backlog.

## Why

PHP packages got no licence or maintenance findings.

## Deviations

- A PHP package with no lockfile licence gets the no-licence warn. The design first said no finding. The design and ADR-0057 now match the build.

## Validation results

- Clean-clone `npm test`: 1487 passed, 0 failed.
- A live scan gave abandoned, archived, and licence warns on real packages.
- Security review: overall low, with no critical or high finding.
- `not-verifiable`: a live failed Packagist read. A test covers it.

## Skipped phases

None
