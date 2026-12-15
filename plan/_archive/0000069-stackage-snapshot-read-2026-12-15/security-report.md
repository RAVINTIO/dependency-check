---
title: "Security Report - 0000069-stackage-snapshot-read"
summary: "Security review of the snapshot fetch and the hpack reader."
---
# Security Report - 0000069-stackage-snapshot-read

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A lockfile points the fetch at another host | `src/scanner/lib/stackage.mjs` | Medium | The URL must start with the Stackage snapshot repo prefix. A test checks that no request goes out |
| S-002 | A tampered snapshot changes versions | `src/scanner/lib/stackage.mjs` | Medium | The body must match the pinned size and SHA-256 |
| S-003 | A large snapshot exhausts memory | `src/scanner/lib/stackage.mjs` | Low | Bodies cap at 5,000,000 bytes, with a 30-second timeout |
| S-004 | The fetch leaks the GitHub token | `src/scanner/lib/scan.mjs` | Low | The reader uses the feed fetch, which never holds the token |
| S-005 | A note quotes manifest text | `src/scanner/lib/hackage-lock.mjs` | Low | Notes hold counts and fixed causes only |
| S-006 | Transitive snapshot packages go unscanned | `src/scanner/lib/hackage-lock.mjs` | Medium | Accepted as R-135. The note and docs say so |

## Risk register cross-check

- R-135: accepted, as S-006 records.
- R-136: mitigated, as S-001 and S-002 record.

## Overall

Overall risk: low. No critical or high finding.
