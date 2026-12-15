---
title: "Verification Report - 0000056-go-registry-checks"
summary: "Acceptance criteria checked by a local CLI scan against the live deps.dev and OSV APIs."
---
# Verification Report - 0000056-go-registry-checks

## Setup

The agent wrote a scratch repo with a `go.mod` that requires three modules. The scan ran the CLI with `--no-source-diff` against the live `api.deps.dev` and `api.osv.dev`, with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-121 AC-1 licence | CLI scan | verified | `github.com/gin-gonic/gin` v1.9.1 (`MIT`) gave no licence finding. `github.com/hashicorp/terraform` v1.6.0 gave the weak copyleft review warn |
| REQ-121 AC-2 deprecated | CLI scan | verified | `github.com/golang/protobuf` v1.5.4 gave `maintenance-health: version deprecated on its registry` |
| REQ-121 AC-3 failed read | Test | verified | A failed fetch gave no licence finding and one maintenance info finding |
| NFR-127 reads | Test | verified | Two runs on one version made one deps.dev call |
| NFR-128 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a live failed deps.dev read, as the agent cannot make `api.deps.dev` fail on demand. The test covers it.
