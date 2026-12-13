# Build report - 0000011-licence-sbom

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 123 | 0 |
| P1 Plan | 0 | primary | 1 | 81 | 0 |
| P2 Implement | 1 | primary | 12 | 736 | 1 |
| P3 Validate and Accept | 2 | primary | 2 | 129 | 1 |
| P4 Ship | 0 | primary | 0 | 12 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000011-licence-sbom

**Run speed:** standard

## Parallelism

- P2 ran U1 to U4 inline, as each unit built on the one before.
- A fresh-context review subagent checked the P2 code while the agent wrote the docs and ran the live probe.
- P3 sent the docs edit pass to a subagent after the agent wrote the verification and security reports.
- P0, P1, and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-056 SBOM rollback and report paths | The writer shared one try block with the report write | yes, by copying the rollback rule from `writeReport` |
| REQ-056 operator case and repeated hashes | The SBOM wrote the lockfile text as it came | partly |
| REQ-054 trimmed newline and full LGPL ids | Found by U1 tests before commit | no |

## Improvement suggestions

- P2: when a writer joins a file family, reuse the rollback rule of the family in its design.
- P1: record which report fields come from the lockfile and which from the registry, so the SBOM gap shows in the plan.

## Stops

- Stops: none.
- Rework: REQ-056 (U3): a failed SBOM write left files and hid the report paths. Cause: shared try block.
- Rework: REQ-056 (U3): lower-case operators and repeated hashes. Cause: raw lockfile text.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 2 (REQ-056) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 0 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 3 | 2 |
| docs | inline | 1 | 0 |
