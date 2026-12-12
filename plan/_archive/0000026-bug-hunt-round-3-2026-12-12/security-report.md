# Security Report - bug-hunt-round-3

**Feature:** 0000026-bug-hunt-round-3
**Version:** 0.3.3

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | integrity | scanner | A padded label such as `" CRITICAL"` in `src/scanner/lib/checks/known-vulnerability.mjs` fell to a lower weight, so a block could read as a warn. | Trim the label before the map | mitigated, tests at `src/scanner/test/known-vulnerability.test.mjs:989` |
| S-002 | medium | integrity | scanner | `lowestFix` named a fix from a range that did not hold the version, so the advice could leave a package vulnerable. | Take the highest fix among holding ranges, with events sorted by version | mitigated, tests at `src/scanner/test/known-vulnerability.test.mjs:1176` |
| S-003 | medium | availability | scanner | A check that threw, or returned `[null]`, ended the whole scan in `src/scanner/lib/score.mjs`. | Turn each failure into a `warn` worth 20 that names the check | mitigated, tests at `src/scanner/test/score.test.mjs:284` |
| S-004 | low | integrity | scanner | A non-number or negative point value could lower or break the score. | Clamp and floor each value, and count a non-number as 0 | mitigated, tests at `src/scanner/test/score.test.mjs:146` |
| S-005 | low | integrity | scanner | OSV serves withdrawn records with HTTP 200, and the check scored them in full. | Drop a record with a `withdrawn` field | mitigated, tests at `src/scanner/test/known-vulnerability.test.mjs:989` |
| S-006 | low | integrity | scanner | A merged lockfile copy without a hash hid the hash of another copy, which gave a false warn. | Keep the hash from any copy | mitigated, tests at `src/scanner/test/lockfile.test.mjs:567` |

Injection points: reasons quote check ids and error type names only, never an error message. Path traversal: no new file access.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner still has no runtime or dev dependencies (ADR-0002) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| A crash hides in a long report (R-021) | A faulty check | scanner | low | medium | The finding names the check and the error type | accepted |
| Higher fix marks more upgrades as breaking (R-022) | Overlapping OSV ranges | scanner | medium | low | ADR-0012 records the rule, and the old rule stays as the fallback | accepted |
| A hashed git or bundled entry passes (A-008) | A crafted lockfile | scanner | low | low | npm never writes such a hash | accepted |

## Recommendations

1. Set report file mode 0600 (backlog 0000015).
