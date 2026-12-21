---
title: "Security Report - 0000109-young-npm-no-install-script"
summary: "Security review of the young redirect block and its tarball read."
---
# Security Report - 0000109-young-npm-no-install-script

## Summary

Overall risk: low. The check reads a tarball only inside the ADR-0088 gate, through the existing client and its size caps.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | resource-use | scanner | A lockfile full of young single-maintainer packages costs one tarball read each | The tarball client caps bytes, caches per run, and stops the run after a run-wide failure | mitigated |
| S-002 | low | input-validation | scanner | A hostile `main` value could be long or odd | The slim record keeps strings of 256 characters or fewer, used only for comparison | mitigated |
| S-003 | informational | evasion | scanner | An attacker can move the redirect out of the entry file | Accepted. The advisory path stays | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-246: mitigated. The study found 0 of 396, and the block ends at 7 days.
- R-247: accepted. See S-003.
