---
title: "Risk Register - redirect-literal-url"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.89.0"
---
# Risk Register - redirect-literal-url

**Feature:** 0000117-redirect-literal-url
**Version:** 0.89.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-252 | detection | An attacker moves the URL into a variable | medium | medium | The rule trades this for precision | accepted |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-100 | Malware hard-codes its target | A redirect through a variable passes with a warning | open |
