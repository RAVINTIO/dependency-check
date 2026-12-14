# Build report - 0000047-elixir

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 52 | 0 |
| P1 Plan | 0 | primary | 0 | 31 | 0 |
| P2 Implement | 0 | primary | 1 | 99 | 0 |
| P3 Validate and Accept | 1 | primary | 0 | 44 | 0 |
| P4 Ship | 0 | primary | 0 | 13 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000047-elixir

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U2 shared a test file with U1, so the units ran in sequence.

## Self-corrections

Self-corrections: none.

## Improvement suggestions

- P3: the docs edit subagent reverted a living-doc update that the ship check needs. Brief it on which lines the ship check requires.
- P2: the architecture overview sat at its word limit, so each adapter row forced a trim. Raise its limit or move the adapter list to its own doc.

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
