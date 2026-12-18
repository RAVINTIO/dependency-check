---
title: "Verification Report - 0000084-sarif-output"
summary: "Acceptance criteria checked by a live npm scan and the test suite."
---
# Verification Report - 0000084-sarif-output

## Setup

The agent scanned a scratch `package-lock.json` with `lodash` 4.17.15 against live services with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-146 AC-1 results | CLI scan and test | verified | The scan printed a `SARIF:` path. The file held version `2.1.0` and 6 `warning` results, one per warn finding |
| REQ-146 AC-2 rules, locations, fingerprints | CLI scan and test | verified | Rules `known-vulnerability` and `maintenance-health`. Each result named `package-lock.json` at line 1. Two builds gave the same fingerprints |
| REQ-146 AC-3 opt out and failure | Test | verified | `--no-sarif` wrote no file. A failed write exited 2 with `SARIF write failed` |
| NFR-173 stable alerts | Test | verified | Two builds gave equal `partialFingerprints` |
| NFR-174 stability | Clean-clone suite | verified | 1557 passed, 0 failed |

Not verifiable: the GitHub code scanning upload (A-075). The session has no repo where an upload would leave real alerts unchanged.
