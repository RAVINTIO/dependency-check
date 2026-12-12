# Build report - 0000006-build-provenance

**Run speed:** standard

## Parallelism

- P2 ran U1 and U2 in 2 subagents in one batch, as their files did not overlap. U3 rules and U4 wiring ran inline at the same time.
- A fresh-context review subagent checked the P2 diff while the agent probed live packuments and wrote the docs.
- P3 sent the docs edit pass to a subagent while the clean-clone suite and the live probes ran.
- P0, P1, and P4 ran in sequence, as each step depends on the last.

## Self-corrections

| Rework | Cause | Avoidable |
|--------|-------|-----------|
| REQ-035 drop warns on backports and prereleases | The design compared every earlier version, without a look at real publish histories | yes, by sampling live packuments in P0 |
| REQ-035 bundles with no GitHub signer or no statement repo passed as verified | The rules skipped a comparison when one side was null, so they failed open | yes, by asking what each null means for a forger |
| REQ-034 the SAN names a reusable workflow, and the log entry was not tied to the leaf | The prototype checked the happy path, not the binding between parts | yes, by reading npm's own verifier rules in P0 |

The review also found a throw on a bad percent code, a hashless subject, and a Rekor v2 entry. Each got a test and a fix in P2.

## Improvement suggestions

- P0: sample real registry data for each rule that compares versions, before the design sets the rule.
- P1: for each security comparison, state what a null value on either side gives, and make it fail closed.
- P2: run the review before the docs unit, as the review changed 4 rules.

## Stops

Stops: none. The build log holds 3 `Rework:` lines, all in P2.

- REQ-035 (U3): the drop rule from live data.
- REQ-035 (U3): the signer and statement repo gaps.
- REQ-034 (U2): the SAN repo and the log binding.

## Inherited failures

Inherited failures: none.
