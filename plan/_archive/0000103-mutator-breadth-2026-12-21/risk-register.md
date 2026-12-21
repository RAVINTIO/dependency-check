---
title: "Risk Register - mutator-breadth"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.79.0"
---
# Risk Register - mutator-breadth

**Feature:** 0000103-mutator-breadth
**Version:** 0.79.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-235 | technical | A block reads as an object, or the reverse | medium | low | A wrong guess fails to load and leaves the score | open |
| R-236 | operational | Core scores fall below 90% | high | low | Record each score and file the gap | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-090 | Tokens and bracket pairs locate each family | More invalid mutants | open |
