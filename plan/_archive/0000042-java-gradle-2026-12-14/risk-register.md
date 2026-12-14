---
title: "Risk Register - java-gradle"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.24.0"
---
# Risk Register - java-gradle

**Feature:** 0000042-java-gradle
**Version:** 0.24.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-113 | operational | A Gradle repo with no lockfile gets no report | high | medium | The docs name the opt-in `dependencyLocking` setting | open |
| R-114 | operational | Every registry package warns for a missing hash | high | low | The lockfile holds no hash, so the warning is true | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-035 | A `test*` configuration marks a test-only classpath | A package reads dev by mistake | open |
