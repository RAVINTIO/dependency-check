# Changelog (0000073-actions-registry-checks, 15 Dec 2026)

**Feature:** Actions registry checks
**Version:** 0.53.0
**PR:** [#61](https://github.com/RAVINTIO/dependency-check/pull/61). The north-star skill sets the link in its post-merge commit

## What changed

- GitHub Actions records get `licence` and `maintenance-health` findings from the deps.dev project record of each action repo.
- An archived action repo or a low Scorecard warns. A licence outside the lists warns.
- The licence and maintenance checks share one project read per repo.
- `docs/github-actions.md` and `docs/licence-checks.md` describe the checks. ADR-0067 records the design.

## Why

Actions had no licence or maintenance finding, so an archived action passed unnoticed.

## Deviations

None.

## Validation results

- Clean-clone `npm test`: 1518 passed, 0 failed.
- A live scan warned that `actions/create-release` sits in an archived repo.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
