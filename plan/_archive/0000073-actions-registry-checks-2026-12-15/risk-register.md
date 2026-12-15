---
title: "Risk Register - actions-registry-checks"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.53.0"
---
# Risk Register - actions-registry-checks

**Feature:** 0000073-actions-registry-checks
**Version:** 0.53.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-180 | technical | The repo licence differs from the licence at the pinned version | low | low | The docs say the licence comes from the repo | open |
| R-181 | operational | A workflow-heavy scan adds deps.dev reads | low | low | The shared project client caches each repo once | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-064 | deps.dev holds a project record for most public action repos | Those actions get no finding | open |
