# Changelog (0000098-coverage-gap-tests, 20 Dec 2026)

**Feature:** Coverage gap tests
**Version:** 0.75.0
**PR:** [#89](https://github.com/RAVINTIO/dependency-check/pull/89). The north-star skill sets the link in its post-merge commit

## What changed

- Four new test files cover fourteen modules. Thirteen reach 100% branch coverage, and `registry-data` reaches 98.6%.
- Mutation scores for those modules now range from 89.3% to 100%.
- `actions-info` and `swift-info` refuse names with `.` or `..` parts before they read deps.dev.

## Why

Goal item 2 asks for unit test coverage. The human asked for tests that check real behaviour.

## Deviations

None.

## Validation results

- Clean-clone `npm test`: 1913 passed, 0 failed.
- Branch coverage across all files: 94.43% to 96.20%.
- Security review: overall low, with one low defect fixed.

## Skipped phases

None
