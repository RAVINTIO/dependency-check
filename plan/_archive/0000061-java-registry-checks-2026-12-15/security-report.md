---
title: "Security Report - 0000061-java-registry-checks"
summary: "Security review of the deps.dev maven client wiring and the Gradle verification reader."
---
# Security Report - 0000061-java-registry-checks

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted Maven name shapes the deps.dev request path | `src/scanner/lib/depsdev-versions.mjs` | Low | The ADR-0054 client checks the name and version and encodes both |
| S-002 | A token reaches deps.dev | `src/scanner/lib/scan.mjs` | Low | `releaseInfoClients` passes no headers. The client sends none |
| S-003 | A large or crafted verification file exhausts the reader | `src/scanner/lib/gradle-verification.mjs:34` | Low | The reader refuses a file over 10 MB. Its patterns run in linear time |
| S-004 | A bad hash value enters the integrity field | `src/scanner/lib/gradle-verification.mjs:15` | Low | The pattern takes only 64 hex characters |

## Risk register cross-check

- R-161: mitigated by the per-run cache.
- R-162: mitigated, as S-001 records.
- R-163: mitigated, as S-003 and S-004 record.

## Overall

Overall risk: low. No critical or high finding.
