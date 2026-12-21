---
title: "Verification Report - 0000104-coverage-test-selection"
summary: "Each acceptance criterion checked by fixture runs, unit tests, and timed live runs."
---
# Verification Report - 0000104-coverage-test-selection

## Setup

The agent ran the clean-clone suite, fixture runs with a log of each test file start, and timed live runs on `checks/licence.mjs`.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-166 AC-1: coverage map | Unit tests and a real V8 run | verified | `mutate-coverage.test.mjs` passes 10 tests, one against real V8 output |
| REQ-166 AC-2: selection | Fixture run with a start log | verified | Each mutant ran only its covering file, and stopped at the first failing file |
| REQ-166 AC-3: NoCoverage | Fixture run | verified | An uncovered mutant ran no test. Score 66.7%, covered score 100.0% |
| REQ-167 AC-1: reuse | Fixture and live runs | verified | A rerun on `licence.mjs` reused 107 of 107 results in 1.6 s |
| REQ-167 AC-2: invalidation | Fixture runs | verified | A test edit reran 1 mutant. A far module edit reran both |
| REQ-167 AC-3: safe cache | Unit tests | verified | Missing, malformed, symlinked, oversized, and other-version files read as empty. Git ignores `.mutate/` |
| NFR-207: speed | Timed live run | verified | `licence.mjs` took 10.5 s, against 46 s before |
