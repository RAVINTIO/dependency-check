# Design - 0000104-coverage-test-selection

## Feature
- Problem: the runner reruns every test file for every mutant, and reports no mutant that no test reaches.
- Adoption mode: standard-iterative (signal: `plan/_archive/0000103-mutator-breadth-2026-12-21/` and code in `src/scanner/`)
- Feature ID: 0000104-coverage-test-selection
- Discovery: see `plan/current/discovery.md`

## Product Layer
- User stories:
  - US-161: As a maintainer, each mutant runs only the tests that reach it, and I see uncovered mutants.
  - US-162: As a maintainer, a rerun reuses results for unchanged mutants and tests.
- Acceptance criteria confirmed: 3 (AC-1 to AC-3 in `feature-brief.md`)
- Constraints: zero dependencies.
- Integrations: `node --test` as a child process, with `NODE_V8_COVERAGE` in the clean run.

## Architecture Layer
- Latency target: half the 0000103 run time on `checks/licence.mjs`.
- Availability target: not applicable to a developer tool.
- Scalability target: mutants run in parallel up to the CPU count.
- Security: the runner keeps the cache under `.mutate/` in the root. The runner refuses a symlinked cache file and reads it as untrusted JSON.
- Auth: none.
- Data classification: source code and hashes only.
- Observability: the runner report.
- Cost boundary: not constrained.

## Engineering Layer
- Stack: Node.js 22 / JavaScript ESM with JSDoc / no database / no ORM / no IaC / no cloud / local CLI / GitHub Actions CI / Build target: local
- Components:
  - `src/scanner/tools/mutate/coverage.mjs`: reads V8 coverage files into covered offsets per test file.
  - `src/scanner/tools/mutate/incremental.mjs`: mutant keys, test hashes, and cache load and save.
  - `src/scanner/tools/mutate.mjs`: the clean run per test file, test selection, NoCoverage, and the `--incremental` flag.
- Tests: `mutate-coverage.test.mjs`, `mutate-incremental.test.mjs`, and `mutate.test.mjs` for the wiring.
- Data ownership: the runner owns `.mutate/incremental.json`.
- Deployment: unchanged.
- API versioning: the cache file carries a `version` field. Another version reads as empty.
- Version: 0.79.0 to 0.80.0

## Rules

| Condition | Outcome |
|-----------|---------|
| The innermost V8 range holding the mutant start has count 0, in every test file | NoCoverage, no test run |
| Some test files cover the mutant | Run only those files |
| `--incremental`, same mutant key, same Node version, same hashes of every file its covering tests load | Reuse the stored outcome |
| Cache missing, unreadable, symlinked, or another version | Treat as empty |
| Score | Killed and timed out over all valid mutants. A second score leaves NoCoverage out |

## Component Paths
- src/scanner/
- docs/
- .gitignore
- product.yml

## Scope
- In: coverage selection, NoCoverage, and the incremental cache.
- Out: coverage per single test, config, and schema reports.
- Deferred: none.

## Assumptions
- Coverage of the original code predicts which tests can kill a mutant. Impact if wrong: a missed kill.

## Risks
- A test reads the module at load time in a way V8 does not record. Likelihood low, impact medium. Module-level code counts as covered by every file that imports it.
- A stale cache hides a change in a helper module. Likelihood low, impact low. The stored hashes cover every source file the covering tests load.

## Dependencies
- Upstream: row 0000103.
- Downstream: rows 0000105 and 0000108.
- Approved dependencies: none.

## Active Skills
None

## Skill Map
| Requirement | Best-fit Skill | Rationale |
|-------------|----------------|-----------|
| REQ-166 - Coverage test selection | ravintio-implement | Coverage reader and wiring |
| REQ-167 - Incremental runs | ravintio-implement | Cache module and flag |

## Repo Instructions
None

Agent confirmed against plan/north-star.md: yes // Date and Time confirmed: 21 Dec 2026 @ 05:16 AM UTC
