# Changelog (0000106-strict-jsdoc-types, 21 Dec 2026)

**Feature:** Strict JSDoc types
**Version:** 0.82.0
**PR:** [#99](https://github.com/RAVINTIO/dependency-check/pull/99). The north-star skill sets the link in its post-merge commit

## What changed

- `jsconfig.json` sets strict `checkJs` over `src/`, outside tests.
- A new CI `typecheck` job installs TypeScript 7.1.2 and `@types/node` 22.20.8 with `--no-save` and `--ignore-scripts`, then runs `tsc`.
- 36 source files gained JSDoc types and casts. Strict `tsc` went from 125 errors to 0.

## Why

The human asked whether the kit used strict TypeScript, then approved strict checks through `npx` in CI (ADR-0097).

## Deviations

- The plan split units by `lib` and `tools`. The `bin` folder held 2 more errors, fixed with the library unit.
- The living docs unit updated `README.md` and `architecture-overview.md`. Type edits also triggered 14 reference docs, which each gained one line about the check.

## Validation results

- Clean-clone `npm test`: 2136 passed, 0 failed.
- `licence.mjs` mutation score: 95.3% before and after.
- Security review: one low finding, mitigated.

## Skipped phases

None
