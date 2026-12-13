---
title: "Security Report - 0000036-python"
summary: "Security review of the TOML reader, the Python parsers, and the PyPI check changes."
---
# Security Report - 0000036-python

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A TOML key such as `__proto__` reaches an object prototype | `src/scanner/lib/toml-subset.mjs` `newMap` | Low | Maps have no prototype, and lookups use `Object.hasOwn` |
| S-002 | Deep nesting exhausts the stack | `src/scanner/lib/toml-subset.mjs` `readValue` | Low | Nesting past 32 levels fails the read |
| S-003 | Error reasons quoted key text from the lockfile into reports | `src/scanner/lib/toml-subset.mjs` `assign` and `readHeader` | Low | Fixed in P3. Reasons now hold the line number only |
| S-004 | A crafted requirements line causes slow regex matching | `src/scanner/lib/python-lock.mjs` `PINNED` | Low | The pattern is anchored with no nested repeats, so a match runs in linear time |
| S-005 | A `-r` line sends the read outside the repo | `src/scanner/lib/python-lock.mjs` `parseRequirements` | Low | The parser skips option lines and follows no include |
| S-006 | A compiled requirements file marks transitive packages direct | `src/scanner/lib/python-lock.mjs` `parseRequirements` | Low | Accepted as R-099. No check that serves PyPI reads the direct flag |

## Risk register cross-check

- R-098: mitigated. A refused form exits 4 and names the line.
- R-099: accepted, as S-006 records.
- R-100: accepted. A wrong fix hint leaves the advisory and its decision intact.
- R-101: mitigated, as S-001 records.

## Overall

Overall risk: low. No critical or high finding.
