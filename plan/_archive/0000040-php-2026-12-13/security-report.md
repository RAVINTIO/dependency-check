---
title: "Security Report - 0000040-php"
summary: "Security review of the Composer lockfile parser."
---
# Security Report - 0000040-php

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted key reaches an object prototype | `src/scanner/lib/composer-lock.mjs` | Low | Records sit in a `Map`. `JSON.parse` makes `__proto__` an own key, never a prototype |
| S-002 | An error message leaks lockfile text | `src/scanner/lib/composer-lock.mjs` | Low | Errors name the file and section only |
| S-003 | Every registry package warns for a missing hash | `src/scanner/lib/composer-lock.mjs` | Low | Accepted as R-109. Composer verifies no strong hash |
| S-004 | A crafted `composer.json` marks a package direct | `src/scanner/lib/composer-lock.mjs` `readComposerJson` | Low | Accepted as R-110. Direct flags only order the report |

## Risk register cross-check

- R-109: accepted, as S-003 records.
- R-110: accepted, as S-004 records.

## Overall

Overall risk: low. No critical or high finding.
