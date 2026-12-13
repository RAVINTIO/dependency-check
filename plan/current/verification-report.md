---
title: "Verification Report - 0000037-go"
summary: "Acceptance criteria checked by scanning real go.mod and go.sum files."
---
# Verification Report - 0000037-go

## Setup

The agent copied `go.mod` and `go.sum` from `gin-gonic/gin`, and `go.mod` alone from `hashicorp/vault`, into scratch folders. It also wrote a `go.mod` with an unknown directive. It ran `dependency-check scan --path {dir}` with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| AC-1 records | CLI run | verified | gin: 33 records, 16 direct. vault: 538 records, 194 direct, 9 local replacements dropped |
| AC-2 hashes | CLI run | verified | gin: no hash finding. vault with no `go.sum`: 537 hash warnings and the note `go.sum not read: not found` |
| AC-3 Go checks | CLI run | verified | gin `stdlib` v1.26.0 got 53 Go advisories, and 3 records got advisories. The SBOM lists `pkg:golang` URLs |
| NFR-084 fail closed | CLI run | verified | Exit 4 with `go.mod line 2: directive is not supported` |
| NFR-083 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
