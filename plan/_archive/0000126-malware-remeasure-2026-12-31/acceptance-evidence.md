# Acceptance Evidence - 0000126-malware-remeasure

1. Checks: clean-clone `npm test` 2354 passed, 0 failed, no new baseline failure. `tsc` exit 0. Benchmark exit 0. Archetype gates: none installed. Self-corrections: 1 (the campaign set first searched the package name, not its account).
2. Security: no critical or high finding. 2 low findings, both mitigated.
3. Execution: all 3 criteria of REQ-189 verified by running the test, the study, and the benchmark.
   - The `stonebrook-amber` account: 52 of 52 flagged by `redirect` and `campaign`.
   - Popular npm, recent PyPI, and recent gems: 0 hits.
   - Young npm: 1 raw `redirect` hit on a 2023 package with 2 maintainers, which the gate does not block.
4. Search evidence: no program reported missing.
5. Docs edit pass: `docs/malware-benchmark.md`, ADR-0109, and ADR-0110. 1 cycle, `prose-check.mjs` exit 0.
