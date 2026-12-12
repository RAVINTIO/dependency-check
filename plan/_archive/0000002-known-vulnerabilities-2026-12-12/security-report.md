# Security Report - known-vulnerabilities

**Feature:** 0000002-known-vulnerabilities
**Version:** 0.2.0

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | injection | scanner | `getVuln` in `src/scanner/lib/osv.mjs` returned the record `id` and `aliases` from OSV unchecked. They reached the finding reason, the advisory URL, and the report. | Keep the requested id and filter aliases by the id pattern | mitigated in P2 review rework, tests in `src/scanner/test/osv.test.mjs:420` |
| S-002 | medium | availability | scanner | The paging loop in `src/scanner/lib/osv.mjs` followed `next_page_token` with no limit. A faulty server could keep the scan running forever. | Stop after `MAX_PAGES` (10) and raise `OsvError` | mitigated in P2 review rework, test in `src/scanner/test/osv.test.mjs:427` |
| S-003 | low | availability | scanner | `prepare` in `src/scanner/lib/checks/known-vulnerability.mjs` fetches every advisory record at once through `Promise.all`. | Cap parallel record fetches | accepted, backlog 0000021 |
| S-004 | low | data-exposure | scanner | `request` in `src/scanner/lib/osv.mjs` reads the whole OSV body before it parses it. | Accept while OSV is the one advisory host, over HTTPS | accepted |
| S-005 | low | injection | scanner | An unexpected error message in `prepare` reaches the finding reason. The check cuts it to 200 characters, and `escapeMarkdown` in `src/scanner/lib/report.mjs` escapes it. | None | mitigated |
| S-006 | informational | auth | scanner | `runScan` in `src/scanner/lib/scan.mjs` builds the OSV client from `osvFetch` and the OSV base alone. OSV requests carry no `Authorization` header. | None | mitigated, test in `src/scanner/test/scan.test.mjs:365` |
| S-007 | informational | injection | scanner | `getVuln` encodes the id with `encodeURIComponent`, and `lookup` drops ids outside `^[A-Za-z0-9._:-]{1,200}$`. | None | mitigated |

Path traversal: the change builds no file path from OSV data. The advisory URL uses the filtered id only.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner still has no runtime or dev dependencies (ADR-0002) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| OSV response shape change (R-005) | An OSV API change | scanner | low | medium | Fixtures from live records, a failure becomes a warn finding | none |
| OSV outage (R-006) | OSV down or blocked | scanner | medium | medium | Each package version warns with the cause, and the scan finishes | S-003 accepted |
| Crafted OSV answer (R-007) | A spoofed or faulty answer | scanner | low | medium | Id filter, requested id kept, page cap, Markdown escaping | none |
| Token sent to OSV (R-008) | A shared fetch or header | scanner | low | high | Separate OSV client with no token, NFR-007 test | none |
| Wrong fix version (R-009) | A prerelease or a GIT range | scanner | low | low | Semver tests, `SEMVER` and `ECOSYSTEM` ranges only | none |

## Recommendations

1. Cap parallel OSV record fetches (S-003, backlog 0000021).
2. Set report file mode 0600 (backlog 0000015), since reports now list the advisories of private repos.
