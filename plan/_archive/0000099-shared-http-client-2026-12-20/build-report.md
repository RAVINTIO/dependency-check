# Build report - 0000099-shared-http-client

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 35 | 0 |
| P1 Plan | 0 | primary | 0 | 23 | 0 |
| P2 Implement | 3 | primary | 11 | 666 | 1 |
| P3 Validate and Accept | 1 | primary | 1 | 62 | 1 |
| P4 Ship | 0 | primary | 0 | 10 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000099-shared-http-client

- Parallelism: three subagents moved three client batches at once, with disjoint files. One review subagent ran in P3, beside the clean-clone suite.
- Sequential: U1, the shared module, came first. U5 docs waited for U1 to U4.
- Self-corrections: 0.
- Improvement: give each refactor subagent the mutation score of its module up front, so it can flag a weak baseline early.
- Stops: none. Rework: none.
- Inherited failures: none.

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
| code | inline | 1 | 0 |
| docs | inline | 1 | 0 |
| unclassified | unclassified | 3 | 0 |
