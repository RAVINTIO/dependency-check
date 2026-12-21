---
title: "Risk Register - registry-client-mutation"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.83.0"
---
# Risk Register - registry-client-mutation

**Feature:** 0000108-registry-client-mutation
**Version:** 0.83.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-244 | quality | Disable comments hide real gaps | medium | medium | Each comment states why the mutant is equivalent, and the review checks each | mitigated |
| R-245 | quality | Tests tie to private details | medium | low | Test through exported functions only | mitigated |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-094 | Each module can reach 90% with tests | A backlog entry for the rest | open |
