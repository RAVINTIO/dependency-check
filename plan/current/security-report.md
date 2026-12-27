---
title: "Security Report - 0000117-redirect-literal-url"
summary: "Security review of the literal redirect target and the exports entry."
---
# Security Report - 0000117-redirect-literal-url

## Summary

Overall risk: low. The rule is narrower, and the check reads up to 4 more files from a tarball it already reads.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | detection | capabilities | A URL built at run time passes with a warning | Accepted for precision. A later row can weigh data flow | accepted |
| S-002 | informational | performance | capabilities | A large bundle could hold many navigation names | The check looks up 50 names at most | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-252: accepted. See S-001.
