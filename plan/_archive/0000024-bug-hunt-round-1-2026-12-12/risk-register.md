---
title: "Risk Register - bug-hunt-round-1"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.3.0"
---
# Risk Register - bug-hunt-round-1

**Feature:** 0000024-bug-hunt-round-1
**Version:** 0.3.1
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-015 | technical | Merging duplicates changes report counts that a reader relies on | high | low | ADR-0010 and the data contract state the rule | open |
| R-016 | technical | A stricter parser refuses a real lockfile that npm accepts | low | medium | Fixtures from real npm lockfiles stay green. The reason names the shape. | open |
| R-017 | security | A crafted lockfile writes terminal control characters into the log | low | medium | Reasons cap quoted text at 80 characters and replace control characters | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-005 | npm writes `name` and `version` as strings in every lockfile | The scanner refuses a real lockfile with a clear reason | open |
