---
title: "Verification Report - 0000066-hex-registry-checks"
summary: "Acceptance criteria checked by a local CLI scan against the live hex.pm, deps.dev, and OSV APIs."
---
# Verification Report - 0000066-hex-registry-checks

## Setup

The agent wrote a scratch repo with a `mix.lock` of three Hex entries and one git entry. The scan ran the CLI against the live `hex.pm`, `api.deps.dev`, and `api.osv.dev`, with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-130 AC-1 licence | CLI scan | verified | `ejabberd` 26.9.0 (`GPL-2.0-or-later`) warned as outside the lists. `poison` (`0BSD`) gave no licence finding |
| REQ-130 AC-2 retired | CLI scan | verified | `phoenix_html` 3.0.0 gave `maintenance-health: version retired on Hex` |
| REQ-130 AC-3 failed read | Test | verified | A failed fetch gave no licence finding and one maintenance info finding |
| REQ-130 AC-3 git entry | CLI scan | verified | The git entry `fork` got no licence or maintenance finding |
| NFR-143 reads | Test | verified | Each name made one hex.pm read |
| NFR-144 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a live failed hex.pm read, as the agent cannot make `hex.pm` fail on demand. The test covers it.
