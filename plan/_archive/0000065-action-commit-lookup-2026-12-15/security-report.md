---
title: "Security Report - 0000065-action-commit-lookup"
summary: "Security review of the action tag read."
---
# Security Report - 0000065-action-commit-lookup

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted `uses:` line builds a URL to another host or path | `src/scanner/lib/action-tags.mjs` | Low | The reader checks the lowercase name and rejects `.` and `..` parts. The host is fixed |
| S-002 | A moved tag sets a wrong version | `src/scanner/lib/action-tags.mjs` | Low | The version only steers advisory matching. The commit pin stays in `resolved` |
| S-003 | A large ref list exhausts memory | `src/scanner/lib/action-tags.mjs` | Low | Bodies cap at 5,000,000 bytes, with a 30-second timeout |
| S-004 | The read leaks the GitHub token | `src/scanner/lib/scan.mjs` | Low | The reader uses the feed fetch, which never holds the token |
| S-005 | A note quotes response text | `src/scanner/lib/action-tags.mjs` | Low | Notes hold counts and fixed causes only |

## Risk register cross-check

- R-143: mitigated. The cache keeps one read per repo per scan.
- R-144: mitigated, as S-001 records.

## Overall

Overall risk: low. No critical or high finding.
