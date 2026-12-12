# Security Report - source-diff

**Feature:** 0000033-source-diff
**Version:** 0.7.0

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model, live probes

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | high | integrity | scanner | `listTar` in `src/scanner/lib/tarball.mjs` kept `.` and empty path segments, so `package/lib/./evil.js` hid from the diff. npm extracts it as `lib/evil.js`. | Drop the segments as npm's extract does | mitigated, test "drops empty and dot segments as npm does" |
| S-002 | high | integrity | scanner | One bad tar header turned the whole tarball into a 0-point info finding, while npm skips the header and installs the rest. | Skip a bad header block and read on | mitigated, test "skips a header block with a bad checksum" |
| S-003 | high | integrity | scanner | Type 7 entries were skipped, but npm extracts them as files. | Read type 7 as a file | mitigated, test "lists a contiguous file entry of type 7" |
| S-004 | high | integrity | scanner | `isIgnored` in `src/scanner/lib/checks/source-diff.mjs` skipped any file named like `license.js` in any folder. | Skip npm doc names only without a script extension, and only the root `package.json` | mitigated, test "never treats a script named like an npm doc as a doc" |
| S-005 | medium | integrity | scanner | The publisher's `repository.directory` chose the folder without a check, so a false folder hid an injected file. | Accept it only with the best file match or a matching `package.json` name | mitigated, test "rejects a declared directory whose files and name both differ" |
| S-006 | medium | availability | scanner | A folder search asked one name per `package.json` with no cap, which spends the GitHub quota. | Ask 20 names at most | mitigated, test "asks at most 20 package.json names" |
| S-007 | medium | availability | scanner | pax records parsed by characters failed on a non-ASCII path. | Parse records on bytes | mitigated, test "reads pax records by byte length" |
| S-008 | low | integrity | scanner | The tarball cache key left out the digest, so one wrong lockfile digest hid the right one. | Key by name, version, and digest | mitigated, test "keys the cache by the expected digest" |
| S-009 | low | availability | scanner | The download gate could let a fifth call start as a slot freed. | Pass a freed slot to the next waiter | mitigated, test "never runs more than 4 tarball reads at once" |
| S-010 | medium | integrity | scanner | A file in a folder, or with an extension, that the source folder lacks passes as build output. A root `install.js` beside only `.ts` source passes. | Accept. Live probes showed real builds that emit such files. The release behaviour row checks install scripts. | not mitigated, accepted |
| S-011 | low | privacy | scanner | Tree calls tell GitHub which repo commits a scan depends on. With a token, GitHub can tie them to the account. | Accept. The calls read public repos. `--no-source-diff` stops them. | not mitigated, accepted |

Credential handling: tarball calls use `osvFetch` with only an `Accept` header. Every probe counted 0 `Authorization` headers on registry calls. The tree client sends the token to `apiBase` only, and finding reasons carry constants, counts, and error kinds.

Injection points: repo owner, repo name, commit, and folder each pass a pattern check before they enter a GitHub URL. Tarball paths stay in memory, never touch the disk, and never reach a report.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner still has no runtime or dev dependencies (ADR-0002) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Build writes beside source (R-047) | Normal build | scanner | medium | low | Same-extension rule, `src/` TypeScript rule, 0 hits in 29 live packages | accepted |
| Hostile tarball (R-048) | Registry answer | scanner | low | medium | 64 MB download cap, 256 MB unzip cap, every tar loop moves at least 1 block | none |
| Path in a reason (R-049) | Tarball path | scanner | low | medium | Reasons carry counts only | none |
| Rate limit (R-050) | Unauthenticated scan | scanner | high | low | Run-wide stop, info finding per version, 1 tree call per commit and 21 name reads at most | none |
| Token to registry (R-051) | Wiring error | scanner | low | high | Separate fetches, tested in `src/scanner/test/scan.test.mjs` | none |
| Slow scan (R-052) | Many verified versions | scanner | medium | low | 4 downloads at once, run cache, `--no-source-diff` | none |

## Recommendations

1. Check install scripts that run files absent from the source, in the release behaviour row.
2. Compare file contents for files present in both, in a later row, as the diff checks names only.
