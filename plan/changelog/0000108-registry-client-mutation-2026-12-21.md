# Changelog (0000108-registry-client-mutation, 21 Dec 2026)

**Feature:** Registry client mutation scores
**Version:** 0.83.0
**PR:** [#100](https://github.com/RAVINTIO/dependency-check/pull/100). The north-star skill sets the link in its post-merge commit

## What changed

- 84 new exact-value tests across five modules.
- Six Stryker disable comments, each with a reason, ignore 14 equivalent mutants.
- This row closes backlog entries 0000102 and 0000110.

## Why

Weak assertions let mutants survive. The human chose to close both backlog entries after the Stryker parity rows (ADR-0098).

## Deviations

- The five RED markers shared one baseline run time. The human approved an exception, and backlog 0000111 asks the check to accept a shared baseline.

## Validation results

- Clean-clone `npm test`: 2217 passed, 0 failed.
- Mutation scores with every family: `pypi-info` 100%, `cran-info` 100%, `rubygems-info` 100%, `depsdev-versions` 100%, `known-vulnerability` 94.3%.
- Security review: one informational finding, accepted.

## Skipped phases

None
