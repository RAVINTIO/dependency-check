---
title: "Security Report - 0000104-coverage-test-selection"
summary: "Security review of coverage selection and the incremental cache."
---
# Security Report - 0000104-coverage-test-selection

## Summary

Overall risk: low. The cache is the only file the runner writes in the working tree, and only with `--incremental`.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | file-write | scanner tools | A planted symlink at `.mutate` or its file could redirect the cache write | Refuse symlinks, open reads with `O_NOFOLLOW`, and check the folder before any mutant runs | mitigated |
| S-002 | low | input-validation | scanner tools | A hostile cache file could carry `__proto__` keys or huge data | Null-prototype maps, a 50 MB cap, and per-entry checks | mitigated |
| S-003 | informational | integrity | scanner tools | Parallel runs can lose each other's new entries | Merge before rename. A lost entry only costs a rerun | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-237: mitigated. Module-level code counts as covered by every importing file.
- R-238: mitigated. Stored hashes cover every source file the covering tests load, and the Node version.
- R-239: mitigated. See S-001.
