---
title: "Risk Register - pypi-registry-checks"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.40.0"
---
# Risk Register - pypi-registry-checks

**Feature:** 0000055-pypi-registry-checks
**Version:** 0.40.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-147 | operational | A large Python project spends one PyPI read per version | medium | low | The client caches each version for the scan | open |
| R-148 | security | A crafted package name shapes the PyPI request path | low | medium | The client checks the name and version and encodes both | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-051 | A licence classifier names one licence | A tier may differ | open |
