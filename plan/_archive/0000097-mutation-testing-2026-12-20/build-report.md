# Build report - 0000097-mutation-testing

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 45 | 0 |
| P1 Plan | 0 | primary | 0 | 32 | 0 |
| P2 Implement | 5 | primary | 15 | 908 | 2 |
| P3 Validate and Accept | 1 | primary | 1 | 116 | 1 |
| P4 Ship | 0 | primary | 0 | 9 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000097-mutation-testing

- Parallelism: one subagent built the runner. Four subagents then raised the scores of four checks at once, with disjoint test files. One review subagent ran in P3, beside the clean-clone suite.
- Sequential: U1 came first, as U2 to U5 ran the runner. U6 docs waited for U1 to U5.
- Self-corrections: 2. The agent bounded the per-mutant timeout and stopped whole process groups. The P3 review found path traversal and tokeniser gaps.
- Improvement: add the runner to CI for the four checks once a run takes under a minute.
- Stops: none. Rework: the P3 review fixes.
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
| docs | inline | 1 | 0 |
| unclassified | unclassified | 5 | 0 |
