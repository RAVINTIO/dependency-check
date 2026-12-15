# Build report - 0000062-maven-github-mode

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 33 | 0 |
| P1 Plan | 0 | primary | 1 | 69 | 0 |
| P2 Implement | 0 | primary | 1 | 118 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 34 | 0 |
| P4 Ship | 0 | primary | 0 | 12 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000062-maven-github-mode

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U2 wired the U1 extract into the scan, so the units ran in sequence.

## Self-corrections

- `scan.test.mjs` REQ-089 AC-2 expected the removed GitHub-mode reason. Avoidable: the P1 grep piped through `head`, which hid the match.

## Improvement suggestions

- P1: run the Test impact grep with no output cap, or count matches first.

## Stops

- Rework: REQ-117 (U2). An older test expected the removed GitHub-mode reason. The fix updated the test and the plan's Test impact row.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-117) | 2 | ok |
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
