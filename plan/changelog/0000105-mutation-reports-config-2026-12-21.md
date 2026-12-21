# Changelog (0000105-mutation-reports-config, 21 Dec 2026)

**Feature:** Mutation reports and config
**Version:** 0.81.0
**PR:** [#98](https://github.com/RAVINTIO/dependency-check/pull/98). The north-star skill sets the link in its post-merge commit

## What changed

- `mutate.config.json` sets module globs, thresholds, reporters, jobs, timeout, and mutator choice. With no arguments, the runner reads it from the repo root.
- The `json` reporter writes the mutation-testing-elements schema v2. The `html` reporter writes a static page with no script.
- `// Stryker disable next-line`, `disable`, and `restore` comments mark mutants as ignored.
- A score below `thresholds.break` exits 1. A config or report error exits 2.

## Why

The human asked for the flexibility of Stryker (ADR-0096). Reports and config let a team read and gate scores without CLI flags.

## Deviations

- Test lookup now scans all of `src` and matches import specifiers only. A module name in a string no longer picks a test file.
- The review found a symlinked module could leave mutants outside the temp tree. Module expansion now refuses symlinks.

## Validation results

- Clean-clone `npm test`: 2133 passed, 0 failed.
- Live config run: 96.8% over 157 mutants, exit 1 at break 99.
- Security review: one medium and three low findings, all mitigated.

## Skipped phases

None
