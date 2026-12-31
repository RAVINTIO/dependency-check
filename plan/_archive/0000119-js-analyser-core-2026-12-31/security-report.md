---
title: "Security Report - 0000119-js-analyser-core"
summary: "Security review of behaviour analyser core."
---
# Security Report - 0000119-js-analyser-core

## Summary

Overall risk: low. The folder reads tokens and never runs code. Caps bound its work on a crafted file.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | availability | js-fold | A template expression with a `}` inside a string ends early | The fold yields no value or a shorter string, and the caps still hold | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-254: mitigated. Caps on tokens, depth, and length bound the work.
