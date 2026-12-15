---
title: "Verification Report - 0000060-dotnet-registry-checks"
summary: "Acceptance criteria checked by a local CLI scan against the live deps.dev and OSV APIs."
---
# Verification Report - 0000060-dotnet-registry-checks

## Setup

The agent wrote a scratch repo with a `packages.lock.json` of three NuGet packages. The scan ran the CLI with `--no-source-diff` against the live `api.deps.dev` and `api.osv.dev`, with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-125 AC-1 licence | CLI scan | verified | `Newtonsoft.Json` 13.0.1 (`MIT`) got the allow decision. `iTextSharp` 5.5.13.3 warned as outside the lists |
| REQ-125 AC-2 deprecated | CLI scan | verified | `Microsoft.Azure.KeyVault` 3.0.5 gave `maintenance-health: version deprecated on its registry` |
| REQ-125 AC-3 failed read | Test | verified | A failed fetch gave no licence finding and one maintenance info finding |
| NFR-135 reads | Test | verified | Each version made one deps.dev call |
| NFR-136 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a live failed deps.dev read, as the agent cannot make `api.deps.dev` fail on demand. The test covers it.
