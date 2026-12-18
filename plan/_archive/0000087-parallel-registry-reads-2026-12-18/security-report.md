---
title: "Security Report - 0000087-parallel-registry-reads"
summary: "Security review of the per-host cap and parallel scoring."
---
# Security Report - 0000087-parallel-registry-reads

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A higher load trips a registry rate limit | `src/scanner/lib/limit.mjs` `limitPerHost` | Low | Each host sees at most 8 requests in flight. The live peak matched 0.66.0 at 8 |
| S-002 | A request that never settles holds a slot | `src/scanner/lib/limit.mjs` `limitPerHost` | Low | Each client already sets its own timeout, and an error frees the slot as an answer does |
| S-003 | The token reaches a feed host | `src/scanner/lib/scan.mjs` `runScan` | Low | The feed and GitHub fetches keep their own wrappers, and the token stays on the GitHub fetch |

No new file write, shell call, or dependency.

## Risk register cross-check

- R-210: mitigated, as S-001 states.
- R-211: mitigated, as `mapLimit` keeps input order and each package runs its checks in order. The suite and the live runs gave the same decisions.

## Overall

Overall risk: low. No critical or high finding.
