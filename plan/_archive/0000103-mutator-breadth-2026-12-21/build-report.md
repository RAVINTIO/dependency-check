# Build report - 0000103-mutator-breadth

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 41 | 2519 | 0 |
| P1 Plan | 0 | primary | 0 | 44 | 0 |
| P2 Implement | 1 | primary | 19 | 1168 | 1 |
| P3 Validate and Accept | 3 | primary | 9 | 588 | 1 |
| P4 Ship | 0 | primary | 0 | 15 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000103-mutator-breadth

- Parallelism: a subagent built the Regex family (U3) while the agent built the other families (U2). In P3, three subagents ran at once: one review and two test passes on disjoint files.
- Sequential: U4 waited for U2 and U3, and U5 waited for the U4 scores.
- Self-corrections: 2. The P3 review found 6 defects, one of them a crash. The tokeniser tests found 2 more.
- Improvement: run the runner on its own modules inside P2, before review. The new modules scored 74.5% and 84.0% at first.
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
| code | inline | 3 | 0 |
| docs | inline | 1 | 0 |
| unclassified | unclassified | 1 | 0 |
