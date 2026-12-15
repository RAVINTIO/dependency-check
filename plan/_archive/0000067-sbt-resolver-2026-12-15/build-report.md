# Build report - 0000067-sbt-resolver

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 36 | 0 |
| P1 Plan | 0 | primary | 0 | 38 | 0 |
| P2 Implement | 0 | primary | 2 | 122 | 0 |
| P3 Validate and Accept | 1 | primary | 1 | 83 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000067-sbt-resolver

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. The run had one code unit and one docs unit that documents it.
- P3 dispatched 1 subagent for the docs edit pass.

## Self-corrections

- 1: `scan.test.mjs` counts each lockfile name in truncated-tree skips. Avoidable: the same cause hit row 0000055.

## Improvement suggestions

- P1: add "a new lockfile name" to the Test impact causes, with a grep for `unreadLockfiles`.
- P0: try the Google Maven Central mirror when Maven Central answers 429.

## Stops and rework

- Stops: none.
- Rework: REQ-131 (U1), scan tests that count lockfile names.

## Inherited failures

- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-131) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 1 | 0 |
| content | inline | 1 | 0 |
| unclassified | unclassified | 0 | 1 |
