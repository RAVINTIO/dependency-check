---
title: "Risk Register - maven-github-mode"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.39.0"
---
# Risk Register - maven-github-mode

**Feature:** 0000062-maven-github-mode
**Version:** 0.39.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-145 | security | Maven runs build extensions from each repo on the scan host | medium | high | The opt-in `--maven` flag and its warning, repeated in the docs | open |
| R-146 | security | A crafted archive writes outside the scratch folder | low | high | Each path must resolve inside the folder. Links never write | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-050 | The archive holds the default branch | The resolved tree differs from the tree paths | open |
