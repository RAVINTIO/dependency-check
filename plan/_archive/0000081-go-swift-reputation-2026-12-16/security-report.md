---
title: "Security Report - 0000081-go-swift-reputation"
summary: "Security review of the Go and Swift stats clients."
---
# Security Report - 0000081-go-swift-reputation

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted Go or Swift name shapes a deps.dev or GitHub path | `src/scanner/lib/registry-data.mjs:480` | Low | Owner and repo must match `[A-Za-z0-9_.-]{1,100}`, may not be dots only, and are URL-encoded |
| S-002 | The scan token leaks to another host | `src/scanner/lib/registry-data.mjs:531` | Low | Only the Swift client holds the token, and it reads only the configured GitHub API base. A test checks that no other URL gets an `Authorization` header |
| S-003 | A private Go module name reaches deps.dev | `src/scanner/lib/registry-data.mjs:493` | Low | The deps.dev licence client already sends Go names (ADR-0054) |
| S-004 | A large response body | `src/scanner/lib/registry-data.mjs` `get` | Low | Each read stops at 8 MiB |

No new dependency, shell call, or file read.

## Risk register cross-check

- R-196: mitigated, as the warn carries 5 points only.
- R-197: mitigated, as a failed read gives an `info` finding and each repo reads once per run.
- R-198: mitigated, as S-002 states.

## Overall

Overall risk: low. No critical or high finding.
