---
title: "Verification Report - 0000087-parallel-registry-reads"
summary: "Acceptance criteria checked by live timed scans against 0.66.0, and the test suite."
---
# Verification Report - 0000087-parallel-registry-reads

## Setup

The agent built a scratch `package-lock.json` with 30 common npm packages. It scanned it 7 times with the 0.66.0 build from `origin/main` and 7 times with this branch, in turns, against live services with `--no-cache`. A fetch wrapper under each build counted reads and the peak in flight per host.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-149 AC-1 host cap | Live scans and test | verified | No host passed 8 in flight. `api.osv.dev`, `registry.npmjs.org`, and `api.deps.dev` each peaked at 8. The test held a ninth request until a slot freed |
| REQ-149 AC-2 parallel prepare | Test | verified | Three prepare steps all started before any ended. A prepare that threw mapped to a failure finding |
| REQ-149 AC-3 parallel scoring | Live scans and test | verified | The test peaked at 8 packages in flight and kept lockfile order. Both builds gave `allow 0, warn 30, block 0` from 128 reads |
| NFR-180 host cap | Live scans | verified | Peak 8 per host on every run |
| NFR-181 stability | Clean-clone suite | verified | 1576 passed, 0 failed |

Wall time, median of 7 runs: 0.66.0 took 1877 ms and the branch took 1203 ms. Network noise gave single runs from 900 ms to 6072 ms on both builds.

Not verifiable: none.
