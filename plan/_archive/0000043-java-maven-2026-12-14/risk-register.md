---
title: "Risk Register - java-maven"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.25.0"
---
# Risk Register - java-maven

**Feature:** 0000043-java-maven
**Version:** 0.25.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-115 | security | Maven runs build extensions from the scanned repo | medium | high | The resolver runs only with `--maven`, and the docs name the risk | open |
| R-116 | operational | A nested `pom.xml` outside the reactor goes unscanned | low | medium | The docs say the root project must list its modules | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-036 | The root `pom.xml` lists every module | A module outside the reactor goes unscanned | open |
