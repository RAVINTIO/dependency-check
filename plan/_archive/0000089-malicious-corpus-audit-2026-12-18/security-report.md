---
title: "Security Report - 0000089-malicious-corpus-audit"
summary: "Security review of the corpus recorder, audit script, and offline test."
---
# Security Report - 0000089-malicious-corpus-audit

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | The audit fetches malicious package code | `src/scanner/test/fixtures/corpus/audit.mjs` `main` | Low | It passes `sourceDiff: false`, `capabilityDiff: false`, and `imports: false`, so the scan reads registry metadata only |
| S-002 | The audit leaves a lockfile behind | `audit.mjs` `main` | Low | It writes to a `mkdtemp` folder and removes it in `finally` |
| S-003 | The corpus file ships malware names in the npm package | `src/scanner/test/fixtures/corpus/malicious-corpus.json` | Low | It holds public OSV ids, names, and versions, and no package code |
| S-004 | The recorder sends a credential | `record-corpus.mjs` `get` | Low | It sends a plain GET to a public bucket, with no token |

No library code change, shell call, or new dependency.

## Risk register cross-check

- R-214: mitigated, as S-001 states.
- R-215: accepted. The audit reports a removed version as the scan sees it.

## Overall

Overall risk: low. No critical or high finding.
