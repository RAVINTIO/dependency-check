# Changelog (0000107-action-bumps-codeowners, 21 Dec 2026)

**Feature:** Action bumps and CODEOWNERS
**Version:** 0.85.0
**PR:** [#102](https://github.com/RAVINTIO/dependency-check/pull/102). The north-star skill sets the link in its post-merge commit

## What changed

- `actions/checkout` moves to v7.0.1 and `actions/setup-node` to v7.2.0, each pinned to its tag commit.
- `.github/CODEOWNERS` assigns every path to `@martinjmayer`.
- A pack test checks the pins and the owner file.

## Why

North-star item 5 routes the Dependabot PRs #93 and #94 through the pipeline. The human named the code owner (ADR-0095).

## Deviations

- The pack test lives in a new `repo-ci.test.mjs`, not in `workflow-actions.test.mjs`, which tests the scanner adapter.

## Validation results

- Clean-clone `npm test`: 2245 passed, 0 failed.
- CI passes on the v7 actions.
- Security review: one informational finding, accepted.

## Skipped phases

None
