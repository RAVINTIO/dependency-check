---
title: "Security Report - 0000086-registry-cache"
summary: "Security review of the disk cache for tokenless registry reads."
---
# Security Report - 0000086-registry-cache

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | Another user plants an entry that hides a malicious release | `src/scanner/lib/http-cache.mjs` `prepare` | Medium | The folder gets mode 0700. The cache turns off for a folder another user owns or others can write. Entries get mode 0600 |
| S-002 | A token read lands in the cache | `src/scanner/lib/http-cache.mjs` `cacheableUrl` | Low | Any read with an `Authorization` or `Cookie` header skips the cache. The CLI wraps only the tokenless feed fetch |
| S-003 | An entry for one URL answers another | `src/scanner/lib/http-cache.mjs` `readEntry` | Low | The file name is the SHA-256 of the URL, and the read checks the stored URL too |
| S-004 | A stale 404 changes a decision | `src/scanner/lib/http-cache.mjs` | Low | Only 200 answers enter the cache |
| S-005 | A partial write leaves a broken entry | `src/scanner/lib/http-cache.mjs` `writeEntry` | Low | Writes go to a temporary file, then a rename. A corrupt entry reads as a miss |
| S-006 | A large body fills the disk | `src/scanner/lib/http-cache.mjs` | Low | Bodies over 16 MiB skip the cache |

No shell call or new dependency. The cache holds only public registry data.

## Risk register cross-check

- R-207: mitigated, as S-001 states.
- R-208: mitigated, as S-002 states.
- R-209: mitigated, as S-006 states.

## Overall

Overall risk: low. One medium finding, mitigated. No critical or high finding.
