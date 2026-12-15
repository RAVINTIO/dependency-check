# Changelog (0000060-dotnet-registry-checks, 15 Dec 2026)

**Feature:** .NET registry checks
**Version:** 0.45.0
**PR:** [#52](https://github.com/RAVINTIO/dependency-check/pull/52). The north-star skill sets the link in its post-merge commit

## What changed

- The licence and maintenance checks now serve NuGet packages, from the deps.dev `nuget` version data.
- A deprecated NuGet version warns. A GitHub source repo gets the Scorecard checks.
- ADR-0058 records the design. Backlog entry 0000060 leaves the backlog.

## Why

NuGet packages got no licence or maintenance findings.

## Deviations

- None.

## Validation results

- Clean-clone `npm test`: 1490 passed, 0 failed.
- A live scan gave a deprecated warn and a licence warn on real packages.
- Security review: overall low, with no critical or high finding.
- `not-verifiable`: a live failed deps.dev read. A test covers it.

## Skipped phases

None
