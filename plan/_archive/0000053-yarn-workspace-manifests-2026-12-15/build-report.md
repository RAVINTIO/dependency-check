# Build report - 0000053-yarn-workspace-manifests

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 37 | 0 |
| P1 Plan | 0 | primary | 0 | 36 | 0 |
| P2 Implement | 0 | primary | 3 | 184 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 46 | 0 |
| P4 Ship | 0 | primary | 0 | 12 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000053-yarn-workspace-manifests

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U2 wired the U1 functions into the scan, so the units ran in sequence.

## Self-corrections

Self-corrections: none.

## Improvement suggestions

- P2: `lockfile-search.test.mjs` compares the whole walk result. The P1 Test impact table named it, and the fix took one line.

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
