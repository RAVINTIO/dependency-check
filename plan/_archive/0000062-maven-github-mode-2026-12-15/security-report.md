---
title: "Security Report - 0000062-maven-github-mode"
summary: "Security review of the archive extract and the GitHub-mode Maven run."
---
# Security Report - 0000062-maven-github-mode

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | Maven runs build extensions from each repo on the scan host | `src/scanner/lib/scan.mjs` | Medium | Opt-in through `--maven`, as ADR-0037 set. The docs repeat the warning for both modes |
| S-002 | A crafted archive writes outside the scratch folder | `src/scanner/lib/repo-archive.mjs` | Medium | Every path must resolve inside the folder before any write. `..` and backslashes fail the extract. A test checks it |
| S-003 | A link entry points outside the folder | `src/scanner/lib/tarball.mjs` | Low | `walkTar` visits regular files only, so no link writes |
| S-004 | A large archive fills the disk | `src/scanner/lib/repo-archive.mjs` | Low | The 64 MB packed and 256 MB unpacked caps apply |
| S-005 | The scratch folder outlives the scan | `src/scanner/lib/scan.mjs` | Low | A `finally` step removes it after each repo |
| S-006 | The token reaches the archive host | `src/scanner/lib/repo-archive.mjs` | Low | The client follows the redirect with no token, as before |

## Risk register cross-check

- R-145: accepted with the opt-in flag, as S-001 records.
- R-146: mitigated, as S-002 and S-003 record.

## Overall

Overall risk: medium, from the opt-in Maven run. No critical or high finding.
