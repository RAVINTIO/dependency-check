---
title: "Security Report - 0000122-exfiltration"
summary: "Security review of the exfiltration rule."
---
# Security Report - 0000122-exfiltration

## Summary

Overall risk: low. The rule reads tokens and never runs package code.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | denial of service | `src/scanner/lib/capabilities.mjs` `sendsSecrets` | Many `child_process` calls could fold large strings | At most 50 calls per file, and the folder caps | mitigated |
| S-002 | low | denial of service | `src/scanner/lib/capabilities.mjs` `RECON` | `\S*` after `cat` can backtrack on a long token | Folded strings stop at 100000 characters | mitigated |
| S-003 | low | accuracy | `src/scanner/lib/checks/registry-identity.mjs` | The live false-block rate is not yet measured | Row 0000126 re-measures live packages | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-258: open. Row 0000126 measures it live.
- R-259: mitigated. Sample b11 names `whoami` in a message and gives no hit.
