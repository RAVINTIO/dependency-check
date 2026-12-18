# Acceptance evidence - 0000087-parallel-registry-reads

- Checks: clean-clone `npm test` passed 1576 with 0 failed. No new baseline failure. Self-corrections: 1.
- Security: overall low, with no critical or high finding.
- Execution: 7 live scans per build of a 30-package lockfile. The median wall time fell from 1877 ms on 0.66.0 to 1203 ms. Reads, decisions, and the per-host peak of 8 stayed the same.
- Search evidence: no program reported missing.
- Docs edit pass: changed docs added fewer than 30 lines, so the agent ran it inline. 1 cycle, 0 edits kept, prose-check exit 0.
- Deviation: `score.test.mjs` asserted that prepare steps run in order. No real check reads another check's context, so the test now asserts the ADR-0083 contract.
