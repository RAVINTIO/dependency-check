# Build report - 0000080-maven-central-checksums

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 193 | 0 |
| P1 Plan | 0 | primary | 1 | 82 | 0 |
| P2 Implement | 0 | primary | 2 | 150 | 0 |
| P3 Validate and Accept | 1 | primary | 1 | 117 | 0 |
| P4 Ship | 0 | primary | 0 | 13 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000080-maven-central-checksums

- Parallelism: the docs edit pass ran in the background while the agent wrote the P3 reports.
- Sequential: U1, U2, and U3 ran in order, as each depends on the one before.
- Self-corrections: 1. A Gradle record with only SHA-256 cost a Maven Central read for an `info` finding. A P1 read of `gradle-verification.mjs` would have avoided it.
- Improvement: P1 could list the hash algorithms of every record form that joins a check.
- Improvement: `product-version.mjs` derives 0.31.0 from stale component versions. A backlog entry could align it with `product.yml`.
- Stops: none. Rework: REQ-142 (U2), as Gradle records hold no SHA-1.
- Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 1 (REQ-142) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 2 | 1 |
| content | inline | 1 | 0 |
