# Security Report - Ecosystem adapters and lockfile search

**Skill:** validate-and-accept
**Feature:** 0000034-ecosystem-adapters
**Version:** 0.14.0

> The review makes no code changes. It lists each finding with its location.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | injection | scanner | A tree path from GitHub goes into the contents URL in `src/scanner/lib/github.mjs`. `encodeRepoPath` encodes each segment and throws on an empty, `.`, or `..` segment. The branch ref keeps its slashes, with each segment encoded. | None | mitigated |
| S-002 | low | injection | scanner | Lockfile paths and skip reasons reach the Markdown report. `renderLockfiles` in `src/scanner/lib/report.mjs:160` passes both through `escapeMarkdown`. | None | mitigated |
| S-003 | low | data-exposure | scanner | The walk in `src/scanner/lib/lockfile-search.mjs` never descends a link. A link named `package-lock.json` still opens through `readLocalLockfile` in `src/scanner/lib/scan.mjs:124`, as the root lockfile always has. The person who runs the scan picks the folder, and the report shows only package names from a parsed lockfile. | Keep the root rule. Revisit if a hosted mode scans folders that other people supply. | accepted |
| S-004 | informational | auth | scanner | The token goes to `api.github.com` only. `src/scanner/test/scan.test.mjs:1744` counts the header on the tree and contents calls and finds none on registry calls. | None | mitigated |
| S-005 | informational | config | scanner | A search that fails, truncates, or stops at a limit records `**/{name}` skip entries. The CLI exits 4 for any unread lockfile, so a gap never passes as clean. | None | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner has no runtime or dev dependencies (ADR-0002). |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| R-080 fixture noise | Test lockfiles in a repo add packages | scanner | medium | low | Each package names its lockfile | Accepted. A path filter could follow. |
| R-081 exit 4 breaks a job | A CI job expects 0 to 3 | scanner | medium | medium | `docs/usage.md` names exit 4, and `--allow-skips` gives 0 | None |
| R-082 path escape | A crafted tree path | scanner | low | medium | Per-segment encoding and dot-segment refusal (S-001) | None |
| R-083 rate limit | A repo with many lockfiles | scanner | low | medium | A cap of 100 lockfiles, and a partial report on a rate limit | None |
| R-084 wrong check | A check runs on another ecosystem | scanner | low | high | `serves()` in `src/scanner/lib/score.mjs` skips the check | None |
| R-085 link escape | A folder link leads outside the scan | scanner | low | medium | The walk uses `lstat` and never follows a link | A linked lockfile file still opens (S-003) |

## Recommendations

1. Add a path filter for fixture folders if R-080 noise shows up in real scans.
2. Revisit S-003 before any mode that scans folders other people supply.
