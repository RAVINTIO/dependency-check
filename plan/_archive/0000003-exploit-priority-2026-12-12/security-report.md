# Security Report - exploit-priority

**Feature:** 0000003-exploit-priority
**Version:** 0.3.0

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | availability | scanner | `mapLimit` in `src/scanner/lib/limit.mjs` kept starting OSV record fetches after one failed. | Stop new calls after the first rejection | mitigated in P2 review rework, test in `src/scanner/test/limit.test.mjs:37` |
| S-002 | low | integrity | scanner | The reason in `src/scanner/lib/checks/known-vulnerability.mjs` rounded an EPSS score up to a bonus step the score missed. | Round the text down | mitigated in P2 review rework |
| S-003 | low | availability | scanner | `src/scanner/lib/kev.mjs` reads the whole KEV body, about 1.9 MB, before it parses it. | Accept while the file comes from CISA's GitHub repo over HTTPS | accepted |
| S-004 | low | integrity | scanner | The KEV file comes from the `main` branch of `cisagov/kev-data` with no signature check. | Accept. CISA owns the repo, and a false listing only adds a block. | accepted |
| S-005 | low | injection | scanner | `src/scanner/lib/epss.mjs` puts CVE ids into the query string without encoding. The client drops any id outside `^CVE-\d{4}-\d{4,}$` first. | None | mitigated |
| S-006 | informational | auth | scanner | `runScan` in `src/scanner/lib/scan.mjs` builds the EPSS and KEV clients from `osvFetch`. Requests carry no `Authorization` header. | None | mitigated, test in `src/scanner/test/scan.test.mjs:545` |
| S-007 | informational | injection | scanner | New reason text holds fixed strings, a rounded number, the fix version, and error text cut to 200 characters. `escapeMarkdown` in `src/scanner/lib/report.mjs` escapes it. | None | mitigated |

Path traversal: the change builds no file path from feed data.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner still has no runtime or dev dependencies (ADR-0002) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| KEV file moves (R-010) | A repo change at CISA | scanner | low | medium | Info finding, OSV weight kept | none |
| EPSS shape change (R-011) | An API change | scanner | low | medium | Strict parsing, info finding | none |
| Crafted feed answer (R-012) | A spoofed or faulty answer | scanner | low | medium | Number range checks, CVE filter, Markdown escaping | none |
| Token sent to a feed (R-013) | A shared fetch or header | scanner | low | high | Separate fetch, no token, NFR-011 tests | none |
| KEV block with no fix (R-014) | A KEV listing on an unfixed package | scanner | medium | medium | The reason names KEV and the fix state | accepted |

## Recommendations

1. Set report file mode 0600 (backlog 0000015), since reports list exploited advisories in private repos.
2. Cap the size of feed bodies if a later row reads a feed from a host outside CISA, FIRST, and OSV.
