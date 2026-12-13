# Build report - 0000036-python

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 200 | 0 |
| P1 Plan | 0 | primary | 1 | 91 | 0 |
| P2 Implement | 0 | primary | 7 | 428 | 0 |
| P3 Validate and Accept | 1 | primary | 1 | 111 | 0 |
| P4 Ship | 0 | primary | 0 | 12 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000036-python

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U3 and U4 could share a batch, but they ran in sequence in one context.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-073 (U1) TOML errors quoted key text from the lockfile | The reader did not follow the YAML reader's rule on input text | yes, by reading the YAML reader's error rule first |

## Improvement suggestions

- P2: when a new reader mirrors an old one, copy its error rules into the requirement.

## Stops

Stops: none. The build log holds 1 `Rework:` line.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-073) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 4 | 1 |
| content | inline | 1 | 0 |
