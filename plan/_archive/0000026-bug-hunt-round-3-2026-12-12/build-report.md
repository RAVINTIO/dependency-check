# Build report - 0000026-bug-hunt-round-3

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 2 | primary | 2 | 158 | 1 |
| P1 Plan | 0 | primary | 0 | 59 | 0 |
| P2 Implement | 2 | primary | 7 | 478 | 2 |
| P3 Validate and Accept | 1 | primary | 2 | 177 | 1 |
| P4 Ship | 0 | primary | 0 | 16 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

# Build report - 0000026-bug-hunt-round-3

**Run speed:** standard

## Parallelism

- P0 ran 2 hunters in parallel, one for the score rules and one for the advisory rules.
- P2 ran the score and advisory tracks in one batch. A review subagent then checked the fix diff.
- P3 sent the docs edit pass to a subagent, as the changed docs added 68 lines.
- P1 and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-017 a `[null]` check result crashed `decide` | The plan covered a throwing check, not a bad element in a result array | yes, with a "what if one element is bad" question in P1 |
| REQ-018 out-of-order range events gave a null fix | The new range walk assumed OSV sorts events | yes, by testing the event order the OSV schema allows |
| REQ-017 a merged copy lost another copy's hash | The merge took every field from the lowest-depth copy | yes, by listing each merged field in the design |

## Improvement suggestions

- P1: for each list that a check returns, state what happens to one bad element.
- P1: for each schema that the code walks, name the orders and shapes the schema allows.
- P2: when a merge picks one copy, list each field and say which copy supplies it.

## Stops

Stops: none. No `Blocked:` or `Rework:` line appears in the build log.

## Inherited failures

Inherited failures: none.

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
| code | primary | 2 | 0 |
| docs | inline | 1 | 0 |
