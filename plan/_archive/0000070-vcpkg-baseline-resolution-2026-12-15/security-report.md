---
title: "Security Report - 0000070-vcpkg-baseline-resolution"
summary: "Security review of the vcpkg baseline fetch."
---
# Security Report - 0000070-vcpkg-baseline-resolution

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted baseline sends the fetch to another path or host | `src/scanner/lib/stackage.mjs` | Low | A hashless spec must match the exact commit path form. A test checks three foreign URLs |
| S-002 | Altered content at a commit path sets wrong versions | `src/scanner/lib/stackage.mjs` | Low | TLS and the commit path bound it. Versions feed the report and SBOM only, with no OSV feed |
| S-003 | A large body exhausts memory | `src/scanner/lib/stackage.mjs` | Low | Bodies cap at 5,000,000 bytes, with a 30-second timeout |
| S-004 | The fetch leaks the GitHub token | `src/scanner/lib/scan.mjs` | Low | The reader uses the feed fetch, which never holds the token |
| S-005 | A note quotes file text | `src/scanner/lib/cpp-manifests.mjs` | Low | Notes hold counts and fixed causes only |

## Risk register cross-check

- R-141: mitigated. The label stays, and the note names the cause.
- R-142: mitigated, as S-001 records.

## Overall

Overall risk: low. No critical or high finding.
