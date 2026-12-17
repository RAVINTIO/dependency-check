---
title: "Security Report - 0000082-weekly-download-sources"
summary: "Security review of the pypistats.org reader."
---
# Security Report - 0000082-weekly-download-sources

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted PyPI name shapes the pypistats path | `src/scanner/lib/registry-data.mjs:52` | Low | The name must match the PyPI name pattern, and the client URL-encodes it |
| S-002 | A private PyPI name reaches pypistats.org | `src/scanner/lib/registry-data.mjs:564` | Low | Only young packages that deps.dev already knows as public reach pypistats |
| S-003 | A large or malformed body | `src/scanner/lib/registry-data.mjs` `get` | Low | Each read stops at 8 MiB, and a count that is not an integer leaves downloads null |

No credential handling, shell call, or new dependency.

## Risk register cross-check

- R-199: mitigated, as only young packages read pypistats and a refused read leaves downloads null.
- R-200: accepted, as ADR-0077 records.

## Overall

Overall risk: low. No critical or high finding.
