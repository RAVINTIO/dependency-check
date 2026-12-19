---
title: "Risk Register - young-npm-malware-block"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.71.0"
---
# Risk Register - young-npm-malware-block

**Feature:** 0000093-young-npm-malware-block
**Version:** 0.71.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-219 | operational | A benign new package with 1 maintainer runs an install step | medium | medium | The study matched 17 of 412 young single-maintainer packages, 5 of them ordinary tools. The block ends once the version is 7 days old | open |
| R-220 | security | Young malware with no install script still gets only a `warn` | high | high | A backlog entry records it for a later rule | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-082 | npm lists the maintainers of a package in its packument | The rule never fires | open |
