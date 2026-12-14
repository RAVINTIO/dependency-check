# Build report - 0000043-java-maven

**Run speed:** standard

## Parallelism

- The build log records 0 parallel task batches. U2 shared a test file with U1, so the units ran in sequence.

## Self-corrections

- REQ-088 (U1): the test expected direct names in the wrong order. Avoidable: the parser keeps first-seen order, and the test author missed it.

## Improvement suggestions

- P2: `docs/usage.md` sits at its word limit. Each new CLI flag needs a trim elsewhere in that doc.

## Stops

Stops: none. The build log holds one `Rework:` line, for REQ-088, with the cause above.

## Inherited failures

Inherited failures: none.
