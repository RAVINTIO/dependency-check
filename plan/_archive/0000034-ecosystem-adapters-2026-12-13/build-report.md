# Build report - 0000034-ecosystem-adapters

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 0 | primary | 2 | 169 | 0 |
| P1 Plan | 0 | primary | 2 | 162 | 0 |
| P2 Implement | 1 | primary | 14 | 852 | 0 |
| P3 Validate and Accept | 1 | primary | 3 | 234 | 0 |
| P4 Ship | 0 | primary | 0 | 21 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000034-ecosystem-adapters

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. Every unit ran in sequence in the agent's own context.
- P2 sent a fresh-context review to 1 subagent. P3 sent the docs edit pass to 1 subagent while the agent logged checks.
- P0, P1, and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-061 (U4) rate limit dropped scanned lockfiles | The partial report built entries per repo, not per lockfile | yes, by a test per failure point in a multi-lockfile repo |
| REQ-062 (U2) hoisted copy read as direct | The direct rule checked the name, not which copy the workspace resolves | yes, by modelling npm's resolution order in P1 |
| REQ-062 (U2) `file:` target counted as a workspace | The folder rule did not reject `..` segments | yes, by listing hostile folder keys in P1 |
| REQ-061 (U3) tree 404 and branch encoding | The client reused the contents-call error map for trees | partly |

## Improvement suggestions

- P1: for a lockfile rule, write the npm resolution case table before the requirement.
- P2: test each failure point of a multi-item loop for what the partial result keeps.

## Stops

Stops: none. The build log holds 4 `Rework:` lines, all in P2.

- REQ-061 (U4): a rate limit inside a repo dropped its scanned lockfiles.
- REQ-062 (U2): a hoisted copy read as direct beside a nested workspace copy.
- REQ-062 (U2): a `file:` target outside the repo counted as a workspace.
- REQ-061 (U3): a tree 404 read as no lockfile, and a branch slash went out encoded.

## Inherited failures

Inherited failures: none.

## Workflow governance

| Metric | Value | Threshold | Result |
|--------|-------|-----------|--------|
| Rework loops per requirement (highest) | 2 (REQ-061) | 2 | ok |
| `Blocked:` stops | 0 | 1 | ok |
| Mid-pipeline design changes | 1 | 1 | ok |
| Human corrections at gates | 0 | 2 | ok |
| Longest CI run (seconds) | not measured | 420 | ok |

Breaches: 0. The gate reports and does not block. Counts come from marker lines only.

## Dispatch by class and tier

| Class | Tier | Units | Rework |
|-------|------|-------|--------|
| code | inline | 4 | 4 |
| content | inline | 1 | 0 |
