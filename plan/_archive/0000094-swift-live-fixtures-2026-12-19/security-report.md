---
title: "Security Report - 0000094-swift-live-fixtures"
summary: "Security review of the Swift deps.dev fallback and its recorder."
---
# Security Report - 0000094-swift-live-fixtures

## Summary

Overall risk: low. No critical or high finding.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | data-exposure | scanner | The scan token could reach deps.dev | The deps.dev reads in `registry-data.mjs:545` send no headers. A unit test checks that only GitHub gets the token | mitigated |
| S-002 | low | injection | scanner | A pin name reaches the deps.dev URL | `githubRepo` checks the owner and repo, and `encodeURIComponent` escapes the name | mitigated |
| S-003 | informational | config | scanner | A hostile deps.dev body could be large | `get` stops at `MAX_REGISTRY_BYTES`, with the 30 s timeout | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-221: accepted. The no-stars warn also needs 0 stars and 0 forks.
- R-222: mitigated, as the GitHub error stands when deps.dev has nothing.
