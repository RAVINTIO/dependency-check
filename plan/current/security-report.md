# Security Report - reputation

**Feature:** 0000010-reputation
**Version:** 0.11.0

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model, live probes

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | integrity | scanner | The 0-dependents rule in `src/scanner/lib/checks/reputation.mjs` fired on every answered CLI and platform binary in a live run. | Skip versions with a `bin`, `os`, or `cpu` field | mitigated, test "skips the unused popularity rule for a standalone version" |
| S-002 | low | availability | scanner | The npm search sits behind a Cloudflare rate limit. A live run hit a 429 after 24 calls, and later young names got only an info finding. | Accept. The 365-day window keeps calls few, and each skipped name shows an info finding. | not mitigated, accepted |
| S-003 | low | integrity | scanner | `prepare` skipped a name whose first entry came from a private host. | Filter private entries before removing duplicate names | mitigated, test "prepares a name whose first entry comes from a private host" |
| S-004 | low | integrity | scanner | An attacker can fake dependents with throwaway packages, or keep a package's weekly share under half. | Accept. Each sign adds weight only, and other checks still apply. | not mitigated, accepted |

Credential handling: search calls go through `osvFetch` with no Authorization header. The live run counted 0 such headers.

Injection points:
- `src/scanner/lib/npmsearch.mjs` keeps 3 whole numbers per name and drops every text field.
- A dependents string must be 1 to 15 digits.
- Every reason in `src/scanner/lib/checks/reputation.mjs` comes from a constant, and the error kind must match `^[a-z-]+$`.
- `URLSearchParams` encodes the name in the query.

Data exposure: the check sends only names that the registry identity check already sends to the public registry. Private-host, git, file, and link entries send nothing.

Resource limits: a search answer is 1,000,000 bytes at most, with a 30-second timeout.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner has no runtime or dev dependencies (ADR-0002) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Launch spike (R-067) | A real package gains users fast | scanner | medium | low | 10 points per sign | none |
| Rate limit (R-068) | Many young names in one scan | scanner | medium | low | 365-day window, run cache, info per skipped name | accepted |
| Hostile answer (R-069) | Crafted search result | scanner | low | medium | 3 numbers kept, constant reasons | none |
| Private name leak (R-070) | Private-host entry | scanner | low | medium | Same coverage as registry identity | none |

## Recommendations

1. Read daily download series from `api.npmjs.org` where the network allows it.
2. Keep search answers between scans once the scanner keeps state, to stay under the rate limit.
