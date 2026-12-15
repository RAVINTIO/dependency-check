---
title: "Verification Report - 0000073-actions-registry-checks"
summary: "Acceptance criteria checked by a local CLI scan against live deps.dev."
---
# Verification Report - 0000073-actions-registry-checks

## Setup

The agent wrote a scratch repo with one workflow. It used `actions/checkout@v4`, `actions/create-release@v1`, and `tj-actions/changed-files@v44`. The scan ran the CLI against live services with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-134 AC-1 licence | Test | verified | `actions-registry.test.mjs` warns on a GPL project licence. The live actions all carry MIT licences, so none warned |
| REQ-134 AC-2 maintenance | CLI scan | verified | `actions/create-release` warned "source repo archived on GitHub". `actions/checkout` gave no maintenance finding |
| REQ-134 AC-3 failed read | Test | verified | A failed read gave an `info` maintenance finding and no licence finding |
| NFR-151 shared reads | Test | verified | The licence and maintenance checks made one project read per repo |
| NFR-152 stability | Test | verified | The full suite passed in a clean clone, 1518 passed and 0 failed |

Not verifiable: none.
