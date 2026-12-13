---
title: "Security Report - 0000039-ruby"
summary: "Security review of the Gemfile lockfile parser."
---
# Security Report - 0000039-ruby

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted line causes slow regex matching | `src/scanner/lib/gemfile-lock.mjs` | Low | Every pattern is anchored with no nested repeat |
| S-002 | An error message leaks lockfile text | `src/scanner/lib/gemfile-lock.mjs` | Low | Errors name the line number only |
| S-003 | A dev-only gem weighs as runtime | `src/scanner/lib/gemfile-lock.mjs` | Low | Accepted as R-107. Runtime is the strict side |
| S-004 | A version with a dash reads short | `src/scanner/lib/gemfile-lock.mjs` `versionOf` | Low | Accepted as R-108. RubyGems prerelease parts use a dot |

## Risk register cross-check

- R-107: accepted, as S-003 records.
- R-108: accepted, as S-004 records.

## Overall

Overall risk: low. No critical or high finding.
