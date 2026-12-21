# Build report - 0000105-mutation-reports-config

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 0 | 46 | 0 |
| P1 Plan | 0 | primary | 1 | 65 | 0 |
| P2 Implement | 3 | primary | 4 | 250 | 1 |
| P3 Validate and Accept | 1 | primary | 3 | 215 | 1 |
| P4 Ship | 0 | primary | 0 | 15 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000105-mutation-reports-config

- Parallelism: three subagents built directives (U1), reporters (U2), and tests while the agent built config (U3). A review subagent ran in P3 beside the live run.
- Sequential: U4 wired U1 to U3 into the runner, and U5 documented U4.
- Self-corrections: 4. Test lookup matched a module name in a string. The P3 review found 3 defects.
- Improvement: check real paths whenever a glob picks files that a tool will write.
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
| code | inline | 2 | 0 |
| docs | inline | 1 | 0 |
| unclassified | unclassified | 2 | 0 |
