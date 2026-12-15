# Build report - 0000068-bioconductor-packages

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 80 | 0 |
| P1 Plan | 0 | primary | 0 | 47 | 0 |
| P2 Implement | 0 | primary | 1 | 99 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 32 | 0 |
| P4 Ship | 0 | primary | 0 | 16 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000068-bioconductor-packages

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U2 shared a test file with U1, so the units ran in sequence.

## Self-corrections

Self-corrections: none.

## Improvement suggestions

- P0: `build-log-phase.mjs confirm` writes the design confirmation line itself. A hand-written line makes it refuse.
- P4: the post-squash push met the merged head on the remote, until the CI cleanup removed it.

## Stops

Stops: none. The build log holds no `Rework:` line.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 0 | 2 | ok |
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
