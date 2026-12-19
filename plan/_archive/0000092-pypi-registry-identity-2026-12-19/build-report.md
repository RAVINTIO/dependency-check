# Build report - 0000092-pypi-registry-identity

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 184 | 0 |
| P1 Plan | 0 | primary | 1 | 82 | 0 |
| P2 Implement | 0 | primary | 3 | 236 | 0 |
| P3 Validate and Accept | 0 | primary | 1 | 79 | 0 |
| P4 Ship | 0 | primary | 0 | 18 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000092-pypi-registry-identity

- Parallelism: the baseline suite ran in the background during P0. No subagent ran.
- Sequential: U1, U2, and U3 ran in order, as each depends on the one before.
- Self-corrections: 1. The design named `--allow-package` as an opt-out, but it never accepts a block. A P0 read of `docs/usage.md` would have avoided it.
- Improvement: P0 could check that each mitigation names an option that exists.
- Improvement: the docs ship check could fail a living doc that a PR empties, as PR #82 did.
- Stops: none. Rework: REQ-152 (U2), as `--allow-package` never accepts a block.
- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-152) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| content | inline | 3 | 1 |
