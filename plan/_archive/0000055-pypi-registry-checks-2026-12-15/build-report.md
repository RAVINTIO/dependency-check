# Build report - 0000055-pypi-registry-checks

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 31 | 0 |
| P1 Plan | 0 | primary | 1 | 118 | 0 |
| P2 Implement | 0 | primary | 3 | 192 | 0 |
| P3 Validate and Accept | 1 | primary | 1 | 91 | 0 |
| P4 Ship | 0 | primary | 0 | 10 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000055-pypi-registry-checks

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U1 and U2 share `ecosystems.mjs` and one test file, so the units ran in sequence.
- P3 dispatched 1 subagent for the docs edit pass.

## Self-corrections

- `scan.test.mjs:1795` and `:1827` counted the unread lockfile names. Avoidable: the P1 scan grepped for the name list, not for its length.

## Improvement suggestions

- P1: when a run adds lockfile names, grep the tests for the unread lockfile count as well.

## Stops and rework

- Stops: none.
- Rework: REQ-120 (U2), from the two lockfile count asserts.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-120) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 2 | 0 |
| content | inline | 1 | 0 |
| unclassified | unclassified | 0 | 1 |
