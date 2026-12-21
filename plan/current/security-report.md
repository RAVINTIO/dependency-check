---
title: "Security Report - 0000107-action-bumps-codeowners"
summary: "Security review of the action bumps and the CODEOWNERS file."
---
# Security Report - 0000107-action-bumps-codeowners

## Summary

Overall risk: low. Both actions stay pinned to full commit SHAs. CODEOWNERS adds a review request on every PR.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | informational | process | repo | CODEOWNERS requests a review, but only branch protection makes it required | The human can turn on required code owner review in the repo settings | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| actions/checkout | v7.0.1 | none known | - | none |
| actions/setup-node | v7.2.0 | none known | - | none |

## Risk register cross-check

- R-248: mitigated. CI passes on the v7 actions.
