# Security Report - capability-diff

**Feature:** 0000009-capability-diff
**Version:** 0.10.0

> It is advisory. All findings need human review before action.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model, live probes, hostile input timing

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | integrity | scanner | `src/scanner/lib/capabilities.mjs` missed minified loads such as `from"node:child_process"`, and template literal names. | Allow no space before the quote, and accept a backtick | mitigated, test "finds minified ESM loads with no space before the quote" |
| S-002 | medium | integrity | scanner | The member lookbehind dropped `globalThis.fetch(` and `globalThis.eval(`. | Count calls through `globalThis`, `global`, `window`, and `self` | mitigated, test "finds fetch and eval called through the global object" |
| S-003 | low | integrity | scanner | A code file over the 5 MB scan cap in the previous release read as no capabilities, so the next release falsely added them. | Count unscanned files and skip the capability rules after one | mitigated, test "adds no capability when the previous release holds a file over the scan cap" |
| S-004 | low | integrity | scanner | `summariseTar` in `src/scanner/lib/tarball.mjs` counted both copies of a duplicate path. npm installs the last copy. | Keep the last copy only | mitigated, tests "reads the last copy" and "drops an earlier copy" |
| S-005 | low | integrity | scanner | Text patterns miss code that builds a module name at run time, and count a method named `fetch` or `eval` as a call. | Accept. Obfuscation itself warns, and other checks still apply (R-066). | not mitigated, accepted |
| S-006 | low | integrity | scanner | A hostile release that holds a code file over 5 MB hides that file's capabilities. | Accept. The big-patch rule still weighs the growth. | not mitigated, accepted |

Credential handling: tarball requests go through `osvFetch` with no Authorization header. The live scan counted 0 such headers in 228 requests.

Injection points:
- Every reason in `src/scanner/lib/checks/capability-diff.mjs` comes from a constant.
- The error kind in the info reason must match `^[a-z-]+$`.
- No file name or file text reaches the report. The probe report held no file name, `_0x`, or `exec`.

Resource limits:
- The ADR-0018 caps bound each tarball's size, unpacked size, and time.
- The scan skips a code file over 5,000,000 bytes.
- The review timed each pattern on 5 MB hostile input at 70 ms or less.
- The cache keeps summaries, never file contents.

Data exposure: the check sends only public package names and versions to the public registry. It skips other-host entries.

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner has no runtime or dev dependencies (ADR-0002) |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| Good-faith capability (R-062) | A release adds network use | scanner | low | low | Network and filesystem use never warn alone. 0 of 228 live tarballs added a capability. | none |
| Slow scan (R-063) | Many recent versions | scanner | medium | low | 365-day window, 4 downloads at once, a shared cache, and the flag | none |
| Hostile tarball (R-064) | Crafted archive | scanner | low | medium | Size, unpacked, and time caps, a per-file scan cap, and linear patterns | none |
| Report injection (R-065) | Crafted path or code | scanner | low | medium | Constant reasons | none |
| Hidden capability (R-066) | Runtime-built module names | scanner | medium | medium | Obfuscation warns. Other checks apply. | accepted |

## Recommendations

1. Parse JavaScript if a later ADR allows a parser dependency.
2. Compare capabilities per file once the scanner keeps state between scans.
