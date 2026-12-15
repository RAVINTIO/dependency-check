---
title: "Verification Report - 0000069-stackage-snapshot-read"
summary: "Acceptance criteria checked by scanning the Stack project with its live snapshot."
---
# Verification Report - 0000069-stackage-snapshot-read

## Setup

The agent fetched the public `stack.yaml.lock` and `package.yaml` of the Stack project. It copied both to a folder, and made a second copy with a wrong snapshot SHA-256. It ran `dependency-check scan --path {dir}` with no token. The snapshot fetch reached `raw.githubusercontent.com` live.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-107 AC-1 direct records | CLI run | verified | 70 records, 55 direct. `crypton` 1.1.5 came from an extra-dep, and 46 records came from the snapshot |
| REQ-107 AC-2 dev and unmatched | CLI run | verified | 2 dev records. The note counts 20 names outside the snapshot, such as GHC boot packages |
| REQ-107 AC-3 reader forms | Test | verified | `stackage.test.mjs` reads list, map, inline, and `when` forms, and skips a block scalar |
| REQ-108 AC-1 fetch | Test | verified | One fetch per snapshot, with no headers |
| REQ-108 AC-2 refusal | CLI run | verified | The wrong hash kept 24 extra-deps, and the note names the SHA-256 cause |
| REQ-108 AC-3 wiring | CLI run | verified | The live scan held the snapshot records |
| NFR-113 stability | Test | verified | The full suite passed in a clean clone |
| NFR-114 integrity | CLI run | verified | As in REQ-108 AC-2 |

Not verifiable: a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
