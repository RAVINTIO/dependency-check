---
title: "Security Report - 0000052-pnpm-yarn-berry"
summary: "Security review of the YAML subset reader and the pnpm and Yarn 2+ parsers."
---
# Security Report - 0000052-pnpm-yarn-berry

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | Prototype pollution through a `__proto__` key | `src/scanner/lib/yaml-subset.mjs` `newMap` | Low | Maps have no prototype, and tests read a `__proto__` key in block and flow forms |
| S-002 | Stack exhaustion from deep nesting | `src/scanner/lib/yaml-subset.mjs` `readYaml`, `readFlow` | Low | Block nesting uses a frame stack. Flow nesting stops at 32. A test reads 100,000 lines and 101 levels |
| S-003 | Reasons that echo file text into reports | `src/scanner/lib/pnpm-lock.mjs` `readMajor`, `src/scanner/lib/yarn-berry.mjs` `readBerryItems` | Low | Reasons hold line numbers and versions that pass a digit pattern, never raw text |
| S-004 | Regex backtracking on long input | `src/scanner/lib/score.mjs` Yarn 2+ pattern, `yarn-berry.mjs` `HAS_PROTOCOL` | Low | Both patterns are anchored, with no nested repeats |
| S-005 | pnpm and Yarn 2+ packages skip registry identity | `src/scanner/lib/checks/registry-identity.mjs` `skipReason` | Medium | Each skip gives an info finding. OSV, name traps, and the other checks still run. The lockfile names no registry, so a guessed URL could give false blocks (ADR-0028) |
| S-006 | A `link:` path reads outside the repo | `src/scanner/lib/pnpm-lock.mjs` `resolve` | Low | The path only names a graph node. No file read uses it |

## Risk register cross-check

- R-091: mitigated. The reader read five real files, and other forms fail closed with exit 4.
- R-092: mitigated by S-001 and S-002.
- R-093: open by design. S-005 records it.
- R-094 and R-095: accepted. Dev flags lean runtime, and env packages read dev.

## Overall

Overall risk: low. No critical or high finding. Before production, watch for pnpm 11 adoption, as its lockfile exits 4 today.
