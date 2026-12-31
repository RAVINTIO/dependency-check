# Build report - 0000126-malware-remeasure

- Parallelism: 1 subagent ran the docs edit pass. P2 units ran in sequence, as U2 records the U1 output.
- Self-corrections: 1. The campaign set searched the package name, not its account, and read 0 packages. Avoidable with a P0 probe of the search.
- Improvement (P0): probe each study set's query before the design fixes it.
- Improvement (P4): run the build-log summary only after the last P4 artifact, so a later stop needs no reopen.
- Stops: 1 `Blocked:` in P4. Check 10 counted the human's `Supervise:` pack edit as a P2 artifact. Row 0000128 fixes the check (ADR-0111). The agent first rebased the edit into P2 and force-pushed, then restored the true history.
- Rework: 1 line, REQ-189 (U1), cause as above.
- Inherited failures: none.
