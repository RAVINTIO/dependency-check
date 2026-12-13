# Security Report - policy-reachability

**Feature:** 0000012-policy-reachability
**Version:** 0.13.0

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model, live probe

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | availability | scanner | The first import pattern in `src/scanner/lib/imports.mjs` took 80 s on a hostile 1 MB file. | Use patterns with no lazy gap | mitigated, test "reads a hostile 1 MB file in linear time" |
| S-002 | low | integrity | scanner | A quoted comment in an import list, a second `import()` argument, and a shebang bin script read as unused. | Match the `from` clause, allow a comma, and read node shebang files | mitigated, `src/scanner/test/imports.test.mjs:158` |
| S-003 | low | credential handling | scanner | The archive redirect could carry the token to the archive host. | Manual redirect, an https target only, and no headers on the second request | mitigated, `src/scanner/test/repo-archive.test.mjs:36` |
| S-004 | low | path traversal | scanner | A link in a scanned folder could lead the walk outside it. | Skip links in the walk and open files with `O_NOFOLLOW` | mitigated, `src/scanner/test/imports.test.mjs:127`. A folder swapped for a link mid-walk stays a narrow race. |
| S-005 | low | integrity | scanner | An allowlist entry could hide malware. | A block finding keeps the block | mitigated, `src/scanner/test/policy.test.mjs:92` |
| S-006 | low | availability | scanner | A hostile archive could exhaust memory. | 64 MB compressed, 256 MB unpacked, and 20,000 file caps | mitigated, archive size test |

## Dependency risk

The scanner has no dependencies.

## Risk register cross-check

- R-076 hostile archive: mitigated by S-006 and S-001.
- R-077 token to the archive host: mitigated by S-003.
- R-078 allowlist hides a threat: mitigated by S-005.
- R-079 link escape: mitigated by S-004.

## Top actions before production

None open at critical or high.
