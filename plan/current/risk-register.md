---
title: "Risk Register - action-bumps-codeowners"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.85.0"
---
# Risk Register - action-bumps-codeowners

**Feature:** 0000107-action-bumps-codeowners
**Version:** 0.85.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-248 | operational | A major bump changes action inputs | low | medium | Green CI on the PR proves the jobs | mitigated |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-096 | The v7 actions run with Node 22 jobs | CI fails | open |
