---
title: "Risk Register - module-split"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.77.0"
---
# Risk Register - module-split

**Feature:** 0000100-module-split
**Version:** 0.77.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-231 | technical | An import cycle breaks module load | medium | low | The suite fails at once | open |
| R-232 | technical | A test reaches a private helper by path | low | low | Re-exports keep paths | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-088 | Pure moves keep behaviour | The suite fails | open |
