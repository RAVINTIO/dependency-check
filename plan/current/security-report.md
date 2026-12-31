---
title: "Security Report - 0000120-runtime-redirect"
summary: "Security review of run-time redirect."
---
# Security Report - 0000120-runtime-redirect

## Summary

Overall risk: low. The rule folds tokens and never runs package code. It runs only on a file that already holds a navigation call.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | accuracy | capabilities | The live false-match rate of folded targets is not yet measured | Row 0000126 re-measures the young package set | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-255: open. Row 0000126 re-measures live packages.
