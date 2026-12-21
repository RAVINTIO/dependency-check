---
title: "Risk Register - mutation-reports-config"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.81.0"
---
# Risk Register - mutation-reports-config

**Feature:** 0000105-mutation-reports-config
**Version:** 0.81.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-240 | security | Source text in the HTML injects script | medium | medium | Escape every value and set a strict CSP | mitigated |
| R-241 | security | A config path or report folder escapes the repo | low | medium | Check every path, and refuse symlinks | mitigated |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-092 | Stryker's comment syntax suits maintainers | A second syntax to learn | open |
