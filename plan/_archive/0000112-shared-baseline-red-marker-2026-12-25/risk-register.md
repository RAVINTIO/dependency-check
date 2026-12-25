---
title: "Risk Register - shared-baseline-red-marker"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.86.0"
---
# Risk Register - shared-baseline-red-marker

**Feature:** 0000112-shared-baseline-red-marker
**Version:** 0.86.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-249 | integrity | The marker hides bulk stamping | low | medium | Only subagent units in one batch may share it | mitigated |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-097 | The execution plan sits beside the build log | The check flags the shared line | open |
