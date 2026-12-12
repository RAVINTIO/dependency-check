# Security Report - name-traps

**Feature:** 0000005-name-traps
**Version:** 0.5.0

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | integrity | scanner | `compareHashes` in `src/scanner/lib/checks/registry-identity.mjs` gave `match` when one lockfile digest matched. A mirror entry with an extra forged digest passed as a mirror. | Require every lockfile digest of each shared algorithm to be in the registry set | mitigated, tests at `src/scanner/test/name-traps.test.mjs:337` and `:357` |
| S-002 | medium | availability | scanner | The name traps lookups shared the registry identity client in `src/scanner/lib/scan.mjs`. One failed lookup of a private name stopped every later identity lookup. | Give the public lookups a separate client | mitigated, test at `src/scanner/test/scan.test.mjs:1228` |
| S-003 | medium | data exposure | scanner | Public lookups send private-host names to `registry.npmjs.org` (R-038). | The `--no-public-lookup` flag stops them. ADR-0016 records the default. | mitigated by the flag, default accepted |
| S-004 | low | injection | scanner | A hostile list file could run code or put text in a reason (R-039). | `src/scanner/lib/popular.mjs` reads quoted names with a pattern, keeps valid npm names only, and caps the body at 5 MB | mitigated, tests at `src/scanner/test/popular.test.mjs:106` and `:187` |
| S-005 | low | integrity | scanner | Git and bundled entries got a typosquat warn, though npm fetches them by URL. | Skip typosquat for every entry with an unhashed source | mitigated, test at `src/scanner/test/name-traps.test.mjs:327` |

Credential handling: the list and lookup calls use `osvFetch` with only an `Accept` header. The live probe found no `Authorization` header on any feed call. No token appears in any report or stderr line from the probes.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner still has no runtime or dev dependencies (ADR-0002) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| False typosquat warn (R-036) | A real name near a popular one | scanner | medium | low | Warn 40 never blocks alone. Listed names get no typosquat warn. | accepted |
| Mirror noise (R-037) | A mirror host serving public packages | scanner | high | medium | A twin with every digest matching gives no finding | none |
| Private name leak (R-038) | Public lookup | scanner | medium | medium | `--no-public-lookup` | default accepted |
| Hostile list (R-039) | List file content | scanner | low | high | Text-only parse, valid names, 5 MB cap | none |
| List moves (R-040) | Upstream change | scanner | low | medium | Info finding, other checks go on | none |

## Recommendations

1. Pin the list to a commit in a later row, so an upstream change cannot alter results without notice.
2. Weigh a config allowlist for names that sit one edit from a popular package.
