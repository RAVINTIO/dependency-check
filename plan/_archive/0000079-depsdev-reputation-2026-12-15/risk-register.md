---
title: "Risk Register - depsdev-reputation"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.59.0"
---
# Risk Register - depsdev-reputation

**Feature:** 0000079-depsdev-reputation
**Version:** 0.59.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-192 | technical | deps.dev drops the v3alpha dependents call | low | medium | A 404 gives no finding, so scans keep working | open |
| R-193 | technical | A new internal package has no dependents by nature | medium | low | The warn carries 5 points only, below the default threshold | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-070 | deps.dev keeps the `:dependents` call in its v3alpha API | A package gets no reputation finding | open |
