---
title: "Security Report - 0000097-mutation-testing"
summary: "Security review of the mutation runner."
---
# Security Report - 0000097-mutation-testing

## Summary

Overall risk: low. No critical or high finding remains.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | path-traversal | scanner tools | A module path with `..` let a mutant land in a real file | `insideSrc` rejects paths outside `src/` | mitigated |
| S-002 | low | resource | scanner tools | A stuck mutant could leave test processes behind | Each run has its own process group, stopped as a whole | mitigated |
| S-003 | low | resource | scanner tools | A failed copy leaked a temp folder | `makeTree` removes it on error | mitigated |
| S-004 | informational | injection | scanner tools | The runner starts child processes | `spawn` with an argument list and no shell | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-225: accepted. The verification report lists each equivalent survivor.
- R-226: mitigated. The temp copy keeps the tree layout.
