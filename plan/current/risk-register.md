---
title: "Risk Register - coverage-gap-tests"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.75.0"
---
# Risk Register - coverage-gap-tests

**Feature:** 0000098-coverage-gap-tests
**Version:** 0.75.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-227 | technical | A new test passes on broken code | medium | medium | The mutation runner checks each module | open |
| R-228 | operational | The suite slows down | low | low | Fakes only, no live call | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-086 | Most gaps handle bad registry answers | Some branches prove unreachable | open |
