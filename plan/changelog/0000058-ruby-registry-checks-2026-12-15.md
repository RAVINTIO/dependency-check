# Changelog (0000058-ruby-registry-checks, 15 Dec 2026)

**Feature:** Ruby registry checks
**Version:** 0.43.0
**PR:** [#50](https://github.com/RAVINTIO/dependency-check/pull/50). The north-star skill sets the link in its post-merge commit

## What changed

- The licence and maintenance checks now serve gems from `rubygems.org`, from the RubyGems version API.
- A version that RubyGems answers with 404 warns as yanked or removed. A GitHub source repo gets the Scorecard checks.
- Gems from other sources get no request.
- ADR-0056 records the design. Backlog entry 0000058 leaves the backlog.

## Why

Gems got no licence or maintenance findings.

## Deviations

- None.

## Validation results

- Clean-clone `npm test`: 1483 passed, 0 failed.
- A live scan gave a yanked warn and a licence warn on real gems.
- Security review: overall low, with no critical or high finding.
- `not-verifiable`: a live failed RubyGems read. A test covers it.

## Skipped phases

None
