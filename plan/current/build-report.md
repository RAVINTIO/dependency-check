# Build report - 0000036-python

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U3 and U4 could share a batch, but they ran in sequence in one context.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-073 (U1) TOML errors quoted key text from the lockfile | The reader did not follow the YAML reader's rule on input text | yes, by reading the YAML reader's error rule first |

## Improvement suggestions

- P2: when a new reader mirrors an old one, copy its error rules into the requirement.

## Stops

Stops: none. The build log holds 1 `Rework:` line.

## Inherited failures

Inherited failures: none.
