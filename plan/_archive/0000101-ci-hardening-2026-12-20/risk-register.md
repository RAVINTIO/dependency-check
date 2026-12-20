---
title: "Risk Register - ci-hardening"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.78.0"
---
# Risk Register - ci-hardening

**Feature:** 0000101-ci-hardening
**Version:** 0.78.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-233 | operational | The env move breaks the parity check | low | medium | CI runs the step on the PR | open |
| R-234 | technical | The test misreads YAML block scripts | medium | low | The test reads each `run:` block by indent | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-089 | Dependabot runs on this repository | No proposals arrive | open |
