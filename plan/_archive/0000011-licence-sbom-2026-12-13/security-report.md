# Security Report - licence-sbom

**Feature:** 0000011-licence-sbom
**Version:** 0.12.0

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model, live probe

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | integrity | scanner | A failed SBOM write in `src/scanner/lib/sbom.mjs` left earlier SBOM files, and `src/scanner/bin/dependency-check.mjs` hid the report paths. | Remove the SBOMs on failure and print the report paths first | mitigated, tests "removes the SBOMs it wrote when a later write fails" and "prints the report paths and exits 2 when an SBOM write fails" |
| S-002 | low | injection | scanner | A hostile licence string could reach the report or SBOM. | Keep printable ASCII of 256 characters at most, constant reasons, and JSON encoding | mitigated, `src/scanner/lib/licence.mjs` `cleanLicence` and the probe `<script>` licence |
| S-003 | low | path traversal | scanner | A repo name builds the SBOM file name. | Keep letters, digits, dots, and hyphens, and strip leading dots | mitigated, `sbomSlug` tests in `src/scanner/test/sbom.test.mjs:111` |
| S-004 | low | integrity | scanner | An SBOM name could clash with an existing file. | Exclusive temp file with mode 0600 and a hard link that never replaces a file | mitigated, `src/scanner/test/sbom.test.mjs:128` |
| S-005 | low | integrity | scanner | The report licence comes from the lockfile only. A package judged from the registry has no SBOM licence. A legacy licence array reads as none. | Accept. npm lockfile v3 records the licence for most packages. | not mitigated, accepted |

## Dependency risk

The scanner has no dependencies.

## Risk register cross-check

- R-072 hostile licence string: mitigated by S-002.
- R-073 SBOM write clash: mitigated by S-004.

## Top actions before production

None open at critical or high.
