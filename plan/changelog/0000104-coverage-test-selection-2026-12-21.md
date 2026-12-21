# Changelog (0000104-coverage-test-selection, 21 Dec 2026)

**Feature:** Coverage test selection
**Version:** 0.80.0
**PR:** [#97](https://github.com/RAVINTIO/dependency-check/pull/97). The north-star skill sets the link in its post-merge commit

## What changed

- The clean run records V8 coverage per test file. Each mutant runs only the files that reach it, one at a time, and stops at the first failure.
- A mutant no test reaches gets the NoCoverage outcome. The report adds a covered score.
- `--incremental` stores results in `.mutate/incremental.json` and reuses them while Node and every file the covering tests load stay unchanged.

## Why

The human asked for the flexibility of Stryker (ADR-0096). Row 0000103 tripled the mutant count.

## Deviations

- The plan keyed the cache on the mutant context and test files. The review showed that misses helper edits, so stored hashes now cover every loaded source file.
- Mutant runs start each test file with `node <file>`, not `node --test`, to save one process per run.

## Validation results

- Clean-clone `npm test`: 2074 passed, 0 failed.
- `licence.mjs`: 46 s before, 10.5 s cold, and 1.6 s with every result reused.
- Security review: two low findings, both mitigated.

## Skipped phases

None
