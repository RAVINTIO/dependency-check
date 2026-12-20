---
title: "Risk Register - mutation-testing"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.74.0"
---
# Risk Register - mutation-testing

**Feature:** 0000097-mutation-testing
**Version:** 0.74.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-225 | technical | Equivalent mutants hold a score below 90% | medium | low | Record each with its reason | open |
| R-226 | operational | A test reads a fixture by repo path | medium | low | The temp copy keeps the tree layout | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-085 | A token-level mutator gives enough signal | More invalid mutants | open |
