---
title: "Risk Register - bug-hunt-round-5"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.3.5"
---
# Risk Register - bug-hunt-round-5

**Feature:** 0000028-bug-hunt-round-5
**Version:** 0.3.5
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-026 | operational | A partial report reads as a full scan | low | medium | Stderr names the rate limit, and exit 3 shows it unless a block decides | open |
| R-027 | technical | The version rule skips a real repo with an odd but valid version | low | medium | The reason names the entry and field, and the rule allows every semver form | open |
| R-028 | technical | A package whose only advisory answers 404 warns in every repo | low | low | The warning names the 404 ids, so a human can check them | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-010 | A lockfile entry with no `version` or an odd name comes from a damaged or crafted lockfile | A real repo skips, and its reason names the entry | open |
