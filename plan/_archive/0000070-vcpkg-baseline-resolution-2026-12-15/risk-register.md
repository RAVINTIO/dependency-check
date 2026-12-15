---
title: "Risk Register - vcpkg-baseline-resolution"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.37.0"
---
# Risk Register - vcpkg-baseline-resolution

**Feature:** 0000070-vcpkg-baseline-resolution
**Version:** 0.37.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-141 | operational | The fetch fails under a network allowlist | medium | low | The label stays, and the note names the cause | open |
| R-142 | security | A crafted baseline sends the fetch to another path | low | low | The reader allows only the exact commit path form | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-048 | A commit path serves the file as the commit holds it | A port reads a wrong version | open |
