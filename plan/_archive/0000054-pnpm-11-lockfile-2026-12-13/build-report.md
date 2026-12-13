# Build report - 0000054-pnpm-11-lockfile

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 109 | 0 |
| P1 Plan | 0 | primary | 0 | 41 | 0 |
| P2 Implement | 0 | primary | 1 | 75 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 28 | 0 |
| P4 Ship | 0 | primary | 0 | 6 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000054-pnpm-11-lockfile

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U1 and U2 ran in sequence, as U2 documents U1.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-072 (U1) an empty group marked the project document as env | The env test reads a key's presence, and the mapping added every key | yes, by reading the env rule before the mapping |

## Improvement suggestions

- P2: when a mapping feeds an existing parser, list the keys that parser reads for presence.

## Stops

Stops: none. The build log holds 1 `Rework:` line.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-072) | 2 | ok |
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
