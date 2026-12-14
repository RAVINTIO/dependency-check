---
title: "Risk Register - dotnet"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.23.0"
---
# Risk Register - dotnet

**Feature:** 0000041-dotnet
**Version:** 0.23.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-111 | operational | A .NET repo with no lockfile gets no report | high | medium | The docs name the opt-in `RestorePackagesWithLockFile` setting | open |
| R-112 | operational | A dev-only package reads runtime, so its advisories weigh in full | medium | low | Runtime is the strict side | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-034 | A package keeps one version across target frameworks | The scan reports each version once | open |
