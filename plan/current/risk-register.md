---
title: "Risk Register - bug-hunt-round-3"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.3.3"
---
# Risk Register - bug-hunt-round-3

**Feature:** 0000026-bug-hunt-round-3
**Version:** 0.3.3
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-021 | operational | A check failure finding hides a real crash in a long report | low | medium | The finding names the check and the error type | open |
| R-022 | technical | The range rule picks a higher fix than before and marks more fixes as breaking | medium | low | ADR-0012 records the rule, and the old rule stays as the fallback | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-008 | npm never writes integrity for git, `file:`, or bundled entries | Such an entry with a hash still passes | open |
