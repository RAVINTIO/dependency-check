---
title: "Risk Register - action-commit-lookup"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.38.0"
---
# Risk Register - action-commit-lookup

**Feature:** 0000065-action-commit-lookup
**Version:** 0.38.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-143 | operational | A scan with many actions spends one ref read per action repo | medium | low | The cache keeps one read per repo per scan | open |
| R-144 | security | A crafted `uses:` line builds a URL to another host or path | low | low | The parser checks owner and repo names. The reader rebuilds the URL from them | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-049 | The highest tag on a commit names the release | An advisory range may match a near release | open |
