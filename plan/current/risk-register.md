---
title: "Risk Register - coverage-test-selection"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.80.0"
---
# Risk Register - coverage-test-selection

**Feature:** 0000104-coverage-test-selection
**Version:** 0.80.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-237 | technical | V8 skips module-level code a test reaches | low | medium | Module-level code counts as covered by every importing file | open |
| R-238 | operational | A stale cache hides a change in a helper module | medium | low | The cache is opt-in, and its key covers the mutant context and test files | open |
| R-239 | security | A planted cache file redirects a write | low | medium | The runner refuses a symlinked cache and writes only under `.mutate/` | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-091 | Coverage of the original code predicts which tests can kill a mutant | A missed kill | open |
