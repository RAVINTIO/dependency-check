# Build report - 0000012-policy-reachability

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 3 | 201 | 0 |
| P1 Plan | 0 | primary | 494 | 29691 | 0 |
| P2 Implement | 1 | primary | 12 | 725 | 1 |
| P3 Validate and Accept | 2 | primary | 1 | 112 | 1 |
| P4 Ship | 0 | primary | 0 | 12 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000012-policy-reachability

**Run speed:** standard

## Parallelism

- P2 ran U1 to U4 inline, as each unit built on the one before.
- A fresh-context review subagent checked the P2 code while the agent wrote the docs and ran the live probes.
- P3 sent the docs edit pass to a subagent while the agent wrote the verification and security reports.
- P0, P1, and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-057 quadratic import pattern | A lazy gap between `import` and `from` | yes, by timing a hostile input in the RED tests |
| REQ-057 missed import forms | The patterns assumed a plain import list and one argument | partly |
| REQ-059 a read with 0 source files flagged every dependency | The design treated an empty read as a full read | yes, by a lockfile-only case in P1 |
| U1 and U2 test fixtures | A double-zipped archive and a malware label | yes |

## Improvement suggestions

- P2: add a timing test for every regex that reads untrusted text.
- P1: list the empty-input case for each reader in the requirement.

## Stops

- Stops: none.
- Rework: REQ-057 (U1): quadratic pattern. Cause: lazy gap.
- Rework: REQ-057 (U1): missed import forms. Cause: narrow patterns.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 2 (REQ-057) | 2 | ok |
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
