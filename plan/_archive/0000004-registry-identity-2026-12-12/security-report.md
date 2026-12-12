# Security Report - registry-identity

**Feature:** 0000004-registry-identity
**Version:** 0.4.0

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | integrity | scanner | `src/scanner/lib/lockfile.mjs` merged copies of one version and kept one. A forged nested copy hid behind a genuine top copy, yet `npm ci` installs both. | Mark copies with different hashes or URLs, and block them | mitigated, tests at `src/scanner/test/lockfile.test.mjs:671` and `src/scanner/test/registry-identity.test.mjs:293` |
| S-002 | high | integrity | scanner | In `src/scanner/lib/registry.mjs`, one slow packument failed the run and dropped answers already fetched. Forged entries then scored 0. | Serve cached answers after a run-wide failure | mitigated, tests at `src/scanner/test/registry.test.mjs:253` |
| S-003 | medium | data exposure | scanner | An entry with no `resolved` URL sent its name to the public registry. A private name leaks the target that dependency confusion needs. | Skip an entry with no URL, with an info finding | mitigated, tests at `src/scanner/test/registry-identity.test.mjs:304` |
| S-004 | medium | integrity | scanner | A trailing-dot registry host skipped every identity and age rule. | Strip one trailing dot before the host compare | mitigated, tests at `src/scanner/test/registry-identity.test.mjs:317` |
| S-005 | low | availability | scanner | The client cached whole packuments for the run, up to 50 MB each. | Cache only version hashes and dates | mitigated, tests at `src/scanner/test/registry.test.mjs` "keeps only the dist hashes" |
| S-006 | low | injection | scanner | Reasons could carry registry text into the report. | Reasons carry constants, statuses, error names, the validated version, and whole days only | mitigated by design in `src/scanner/lib/checks/registry-identity.mjs` |
| S-007 | low | integrity | scanner | A forged scoped entry that the registry lacks gets info, not block (R-035). `npm ci` fails that install on its own. | Accept, so private scoped packages do not block every scan | not mitigated, accepted |

Credential handling: registry calls use `osvFetch` with only an `Accept` header. The REQ-028 AC-1 test found no `Authorization` header on any registry call. No token appears in any report or stderr line from the live probes.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner still has no runtime or dev dependencies (ADR-0002) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Private name leak (R-029) | Lookup of a private-host or no-URL entry | scanner | low | high | Skip rules send no request | none |
| Registry rate limit (R-030) | A large org scan | scanner | medium | medium | 8 calls at once, a run-wide stop, cached answers kept | none |
| Oversized packument (R-031) | A huge package document | scanner | low | low | The 50 MB cap and a slim cache | none |
| Crafted packument text (R-032) | Registry answer | scanner | low | medium | Reasons never quote registry text | none |
| Token sent to the registry (R-033) | Wrong fetch | scanner | low | high | `osvFetch` with no `Authorization` header | none |
| Scoped forged entry passes as info (R-035) | A scoped name the registry lacks | scanner | low | medium | `npm ci` fails the install | accepted |

## Recommendations

1. Add authenticated registry lookups for private scopes in a later row.
2. Weigh a scan-level note when the registry fails, so an outage shows in the summary.
