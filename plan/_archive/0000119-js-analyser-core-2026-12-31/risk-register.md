---
title: "Risk Register - js-analyser-core"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.91.0"
---
# Risk Register - js-analyser-core

**Feature:** 0000119-js-analyser-core
**Version:** 0.91.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-254 | availability | A crafted file makes the folder slow | medium | medium | Caps on tokens, depth, and length | mitigated |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-102 | Malware builds strings from literals in one file | The folder yields no value | open |
