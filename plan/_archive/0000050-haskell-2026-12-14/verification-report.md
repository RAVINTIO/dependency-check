---
title: "Verification Report - 0000050-haskell"
summary: "Acceptance criteria checked by scanning Haskell lockfiles."
---
# Verification Report - 0000050-haskell

## Setup

The agent fetched the public `stack.yaml.lock` of the Stack project itself. It wrote a freeze file with two pins, a flag item, and an `installed` item. It also wrote a freeze file with a range constraint. It ran `dependency-check scan --path {dir}` with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-102 AC-1 freeze records | CLI run | verified | 2 records, `aeson` and `text`. The flag and `installed` items gave none |
| REQ-102 AC-2 Stack records | CLI run | verified | 24 records from 24 Hackage entries. The lockfile entry carries the snapshot note |
| REQ-102 AC-3 refusal | CLI run | verified | Exit 4 for the range constraint |
| REQ-103 AC-1 ecosystem | CLI run | verified | `aeson` 2.0.0.0 warned on HSEC-2023-0001. `Cabal` 3.16.1.0 warned on HSEC-2026-0006 |
| REQ-103 AC-2 hash | CLI run | verified | Each record carries the 0-point info finding |
| REQ-103 AC-3 SBOM | CLI run | verified | The SBOM lists `pkg:hackage/aeson@2.0.0.0` |
| NFR-109 stability | Test | verified | The full suite passed in a clean clone |
| NFR-110 fail closed | CLI run | verified | Exit 4, as in REQ-102 AC-3 |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
