---
title: "Security Report - 0000113-redirect-sibling-check"
summary: "Security review of the sibling study."
---
# Security Report - 0000113-redirect-sibling-check

## Summary

Overall risk: low. The study reads hostile tarballs in memory and never writes or runs them. It is a test fixture that CI does not run.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | detection | registry-identity | 36 of 44 malicious siblings pass with a warning once the version is 7 or more days old | Weigh a wider gate (backlog 0000114) | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-250: mitigated. The study never writes or runs package bytes.
