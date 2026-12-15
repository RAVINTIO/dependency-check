---
title: "Verification Report - 0000075-hackage-registry-checks"
summary: "Acceptance criteria checked by a local CLI scan against live Hackage."
---
# Verification Report - 0000075-hackage-registry-checks

## Setup

The agent wrote a scratch repo with a `cabal.project.freeze` that pins `aeson` 0.7.0.0, `hledger-lib` 1.32, and `text` 2.0.2. The scan ran the CLI against live services with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-136 AC-1 licence | CLI scan | verified | `hledger-lib` (GPL) warned as outside the lists. `text` (`BSD2`) and `aeson` (`BSD3`) gave no licence finding |
| REQ-136 AC-2 maintenance | CLI scan | verified | `aeson` 0.7.0.0 warned "version deprecated on Hackage" |
| REQ-136 AC-3 failed read | Test | verified | A failed read gave an `info` maintenance finding and no licence finding |
| NFR-155 two reads | Test | verified | The client caches the cabal and preferred reads per scan |
| NFR-156 stability | Test | verified | The full suite passed in a clean clone, 1524 passed and 0 failed |

Not verifiable: none.
