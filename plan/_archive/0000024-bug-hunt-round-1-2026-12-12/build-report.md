# Build report - 0000024-bug-hunt-round-1

**Run speed:** standard

## Phases

| Phase | Agents | Model tier | Wall clock (min) | Wall clock (s) | Parallel batches |
|-------|--------|------------|------------------|----------------|------------------|
| P0 Discovery | 2 | primary | 4 | 242 | 1 |
| P1 Plan | 0 | primary | 1 | 78 | 0 |
| P2 Implement | 4 | primary | 9 | 561 | 1 |
| P3 Validate and Accept | 1 | primary | 2 | 175 | 0 |
| P4 Ship | 0 | primary | 0 | 17 | 0 |

- The P4 time is provisional. `post-squash.mjs` closes it at the PR's close time.

## Parallelism

- P2 ran 1 batch of 3 fix-track subagents, one per file group, at the same time.
- A review subagent then checked the whole fix diff. The docs unit ran in the main context beside it.
- P3 sent the docs edit pass to a subagent, as the changed docs added 127 lines.
- P0 used parallel hunters. P1 and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-013 EPSS text still rounded up within 1e-6 of a step | The P1 fix rounded the float before it cut it | yes, by cutting the decimal text from the start |
| REQ-013 `aliases` unguarded in two places | The fix track guarded only the fields the hunt named | yes, with a search for every read of the field |
| REQ-012 quoted text split a surrogate pair | The cap counted UTF-16 units | yes |
| Test file rebuilt | A heredoc turned escape codes into raw characters | yes, by building odd characters from char codes |

## Improvement suggestions

- P0: when a hunt finds one unguarded field read, search for every read of that field.
- P2: build odd Unicode test input from char codes, not escape text in a shell heredoc.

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
| code | primary | 3 | 0 |
| docs | inline | 1 | 0 |
