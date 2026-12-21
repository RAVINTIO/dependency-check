---
title: "North Star Report"
summary: "What the agent built towards the north star, and what remains open."
---
# North Star Report

**Achieved:** 2026-12-21T09:37:53Z
**North star:** `plan/north-star.md`

## Summary

The Stryker parity goal is met. The zero-dependency runner has 16 mutator families, coverage test selection, an incremental cache, a config file, schema and HTML reports, thresholds, and disable comments. Strict `tsc` checks the code in CI, and the suite grew from 1924 to 2245 tests.

## Shipped features

| Order | Feature id | Title | PR | Version |
|-------|-----------|-------|----|---------|
| 84 | 0000103-mutator-breadth | Mutator breadth | [#96](https://github.com/RAVINTIO/dependency-check/pull/96) | 0.79.0 |
| 85 | 0000104-coverage-test-selection | Coverage test selection | [#97](https://github.com/RAVINTIO/dependency-check/pull/97) | 0.80.0 |
| 86 | 0000105-mutation-reports-config | Mutation reports and config | [#98](https://github.com/RAVINTIO/dependency-check/pull/98) | 0.81.0 |
| 87 | 0000106-strict-jsdoc-types | Strict JSDoc types | [#99](https://github.com/RAVINTIO/dependency-check/pull/99) | 0.82.0 |
| 88 | 0000108-registry-client-mutation | Registry client mutation scores | [#100](https://github.com/RAVINTIO/dependency-check/pull/100) | 0.83.0 |
| 89 | 0000109-young-npm-no-install-script | Young npm malware without install scripts | [#101](https://github.com/RAVINTIO/dependency-check/pull/101) | 0.84.0 |
| 90 | 0000107-action-bumps-codeowners | Action bumps and CODEOWNERS | [#102](https://github.com/RAVINTIO/dependency-check/pull/102) | 0.85.0 |

## Decisions

| ADR | Title | Decided by |
|-----|-------|-----------|
| ADR-0096 | Stryker parity roadmap | agent |
| ADR-0097 | Strict JSDoc type check | agent |
| ADR-0098 | Mutation score bar for registry clients | agent |
| ADR-0099 | Young npm redirect block | agent |
| ADR-0095 revision | CODEOWNERS owner and the v7 actions | human named the owner |

## Stops

| Feature id | Stop | Resolution |
|-----------|------|-----------|
| 0000107-action-bumps-codeowners | CODEOWNERS needed owner handles | The human named Martin Mayer, `@martinjmayer`. The row moved after 0000109 while it waited |
| 0000108-registry-client-mutation | `build-log-check` flagged five RED markers that shared one baseline run time | The human approved a one-off exception with a note in the build log |

## Open items

- 0000111: `build-log-check` should accept one shared-baseline RED marker for parallel subagent units.
