---
title: "Risk Register - vex-output"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.65.0"
---
# Risk Register - vex-output

**Feature:** 0000085-vex-output
**Version:** 0.65.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-205 | technical | A reader takes `in_triage` as a final verdict | low | low | The detail text says the scanner did no reachability analysis | open |
| R-206 | security | The file leaks data the report does not hold | low | medium | The builder reads only report fields, and the file gets mode 0600 | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-076 | A KEV listing or malware label justifies `exploitable` | A reader ranks the advisory too high | open |
