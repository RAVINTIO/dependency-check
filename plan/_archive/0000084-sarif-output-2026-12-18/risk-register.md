---
title: "Risk Register - sarif-output"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.64.0"
---
# Risk Register - sarif-output

**Feature:** 0000084-sarif-output
**Version:** 0.64.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-203 | technical | A large repo gives a file over the GitHub upload limit | low | low | Info findings give no result | open |
| R-204 | security | The file leaks data the report does not hold | low | medium | The builder reads only report fields, and the file gets mode 0600 | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-075 | GitHub accepts a lockfile location at line 1 | The upload rejects the file | open |
