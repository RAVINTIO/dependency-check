---
title: "Risk Register - yarn-workspace-manifests"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.35.0"
---
# Risk Register - yarn-workspace-manifests

**Feature:** 0000053-yarn-workspace-manifests
**Version:** 0.35.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-137 | operational | A repo with hundreds of members spends one contents call each | medium | low | The 500 cap bounds it | open |
| R-138 | technical | A member that a glob misses keeps its packages out of the direct set | low | low | The note counts the members read | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-046 | Members sit in folders below the lockfile | The old note stays | open |
