# Build report - 0000079-depsdev-reputation

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 60 | 0 |
| P1 Plan | 0 | primary | 0 | 1 | 0 |
| P2 Implement | 0 | primary | 1 | 103 | 0 |
| P3 Validate and Accept | 0 | primary | 0 | 44 | 0 |
| P4 Ship | 0 | primary | 0 | 0 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000079-depsdev-reputation

- Parallelism: the docs edit pass ran in the background while the agent wrote the P3 reports.
- Self-corrections: 1. NuGet left the row after a live read. A P0 probe of the NuGet dependents call would have avoided it.
- Improvement: P0 could probe each ecosystem it names against the live API.
- Stops: none. Rework: REQ-140 (U1), as deps.dev serves no NuGet dependents.
- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-140) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 1 | 1 |
| content | inline | 1 | 0 |
