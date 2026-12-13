# Security Report - release-behaviour

**Feature:** 0000008-release-behaviour
**Version:** 0.9.0

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model, live probes

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | integrity | scanner | Weak release signs on old releases stacked with maintenance signs in `src/scanner/lib/checks/release-behaviour.mjs`. 10 of 553 live versions warned on weak signs alone. | Count the weak signs only for a release under 365 days old | mitigated, test "counts the weak signs only for a version published in the last 365 days" |
| S-002 | low | integrity | scanner | A publisher whose only other release shared the same publish time counted as first-time. | Count an equal time as earlier | mitigated, test "counts a release with the same publish time as earlier" |
| S-003 | low | integrity | scanner | The patch-line test compared text, so `1.02.0` and `1.2.1` sat on different lines. | Compare the numbers without leading zeros | mitigated, test "compares the patch line by number" |
| S-004 | low | integrity | scanner | An attacker who steals a token publishes under the owner's own account, so the publisher rule misses it. | Accept. The install script rule and the provenance checks cover that path. | not mitigated, accepted |
| S-005 | low | integrity | scanner | A hostile release over 365 days old keeps its weak signs hidden. | Accept. An added install script counts at any age. | not mitigated, accepted |

Credential handling: the check sends no request of its own. It reads the packument that the registry client fetched through `osvFetch` with no token.

Injection points:
- `src/scanner/lib/registry.mjs` keeps a sha256 digest of install scripts, never their text.
- Publisher names stay out of reasons.
- Dependency names reach a reason only if they pass the npm name pattern, which holds no bracket, angle bracket, or space.
- Version keys must match a strict semver pattern before any compare.

Data exposure: no data leaves the machine beyond the existing packument call.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner has no runtime or dev dependencies (ADR-0002) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Report flood (R-058) | Common maintainer changes | scanner | high | low | 10 points per weak sign, a 365-day window, trusted publishing counts as known | none |
| Hostile text (R-059) | Registry answer | scanner | low | medium | Script digest, name pattern, publisher never quoted | none |
| Cache growth (R-060) | Packuments with thousands of versions | scanner | medium | low | 4 small fields per version. The review timed 20,000 versions at about 47 ms per entry. | none |
| Legit script added (R-061) | Native build added | scanner | low | low | A warn asks for review | accepted |

## Recommendations

1. Compare install script contents and code capabilities in the capability diff row.
2. Track maintainer list changes between scans once the scanner keeps state.
