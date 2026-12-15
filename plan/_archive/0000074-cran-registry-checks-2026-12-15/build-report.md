# Build report - 0000074-cran-registry-checks

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 108 | 0 |
| P1 Plan | 0 | primary | 0 | 16 | 0 |
| P2 Implement | 0 | primary | 1 | 106 | 0 |
| P3 Validate and Accept | 1 | primary | 0 | 53 | 0 |
| P4 Ship | 0 | primary | 0 | 15 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000074-cran-registry-checks

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U2 documented U1, so the units ran in sequence.

## Self-corrections

- U1: the test fixture named a mixed-case repo, and the project client lowercases it. Avoidable: the Swift test already used lowercase names.

## Improvement suggestions

- P2: the CRAN and Bioconductor checks read the r-hub mirrors because CRAN hosts are blocked here. A later row could read CRAN hosts first where reachable.

## Stops

Stops: none. One `Rework:` line, for the test fixture above.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-135) | 2 | ok |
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
