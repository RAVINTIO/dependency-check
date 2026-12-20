# Build report - 0000096-security-hardening

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 1 | 75 | 0 |
| P1 Plan | 0 | primary | 0 | 46 | 0 |
| P2 Implement | 5 | primary | 6 | 364 | 1 |
| P3 Validate and Accept | 1 | primary | 3 | 201 | 1 |
| P4 Ship | 0 | primary | 0 | 22 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000096-security-hardening

- Parallelism: five implement subagents ran U1 to U5 at once, with disjoint files. One review subagent ran in P3, beside the clean-clone suite.
- Sequential: U6 docs waited for U1 to U5.
- Self-corrections: 2. U2 first dropped linked lockfiles from the walk, which hid them. The P3 review found the coloured sbt paths and the renamed-repo redirects.
- Improvement: give each subagent the existing tests that assert the behaviour it changes, so it can update them inside its scope.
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
