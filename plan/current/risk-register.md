---
title: "Risk Register - bug-hunt-round-4"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.3.4"
---
# Risk Register - bug-hunt-round-4

**Feature:** 0000027-bug-hunt-round-4
**Version:** 0.3.4
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-023 | operational | A report name gains a `-1` suffix, and a script that guesses the name misses it | low | low | The CLI prints both paths, and the usage doc names the rule | open |
| R-024 | security | A shared output folder lets another user read reports | low | medium | Report files get mode 0600 | open |
| R-025 | technical | The 300-character cut hides the end of a long name | low | low | The JSON report keeps the full value | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-009 | The output folder sits on a file system that supports hard links | The write fails with exit 2 and a clear error | open |
