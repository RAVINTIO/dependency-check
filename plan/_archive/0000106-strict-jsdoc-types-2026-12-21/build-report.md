# Build report - 0000106-strict-jsdoc-types

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 63 | 0 |
| P1 Plan | 0 | primary | 0 | 39 | 0 |
| P2 Implement | 1 | primary | 5 | 303 | 1 |
| P3 Validate and Accept | 0 | primary | 0 | 55 | 0 |
| P4 Ship | 0 | primary | 0 | 8 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000106-strict-jsdoc-types

- Parallelism: a subagent fixed the library (U2) while the agent fixed the tools (U3) and wrote the docs (U4).
- Sequential: U2 and U3 waited for the config in U1.
- Self-corrections: 2. The first subagent brief left its scope blank. The bin folder held 2 errors outside both units.
- Improvement: fill every placeholder in a subagent brief before dispatch.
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
| config | inline | 1 | 0 |
| docs | inline | 1 | 0 |
| unclassified | unclassified | 1 | 0 |
