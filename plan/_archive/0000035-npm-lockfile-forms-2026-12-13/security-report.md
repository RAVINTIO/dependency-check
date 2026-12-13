# Security Report - npm lockfile forms

**Skill:** validate-and-accept
**Feature:** 0000035-npm-lockfile-forms
**Version:** 0.15.0

> The review makes no code changes. It lists each finding with its location.

## Summary

**Overall Risk Assessment:** low
**Components Reviewed:** scanner
**Review Scope:** code review, dependency audit, threat model

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | injection | scanner | A crafted `yarn.lock` could mark a runtime package dev, which halves a dev-only advisory warn. The P2 review found 4 such paths in `src/scanner/lib/yarn-lock.mjs`: folder edges, stale ranges, quoted block names, and mixed folder keys. | Each path now has a test and a fix. An unknown root widens the runtime set, never the dev set | mitigated |
| S-002 | medium | injection | scanner | A crafted lockfile could hide a package from every check. A mixed folder key and a v1 `file:` subtree did so. | `yarn-lock.mjs` fails a mixed key. `lockfile-v1.mjs` keeps the nested packages | mitigated |
| S-003 | low | injection | scanner | A yarn sha1 fragment becomes an integrity token. A git commit hash could pose as a tarball hash. | `readResolved` derives a hash only for an HTTP `.tgz` URL, and only when no copy has an integrity line | mitigated |
| S-004 | low | injection | scanner | The manifest path joins the lockfile folder in `src/scanner/lib/scan.mjs`. On GitHub the client encodes each segment and refuses dot segments. Locally the path stays inside the walked folder | None | mitigated |
| S-005 | low | data-exposure | scanner | A lockfile note quotes a read reason. `companionReason` keeps it to a fixed phrase or an error name, never file text or request detail | None | mitigated |
| S-006 | low | config | scanner | A deep v1 tree could overflow the stack. `parseLockfileV1` walks a queue, and a test parses 20,000 levels | None | mitigated |
| S-007 | informational | config | scanner | A missing manifest marks no package dev, so advisories keep full weight. The note names the gap | None | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none | - | none | - | The scanner has no runtime or dev dependencies (ADR-0002). |

## Threat Model

| Threat | Attack Vector | Affected Component | Likelihood | Impact | Existing Mitigation | Gap |
|--------|--------------|-------------------|------------|--------|--------------------|----|
| R-086 unusual yarn layout | A lockfile line that fits no rule | scanner | medium | medium | The parse fails closed with the line number, and exit 4 follows | None |
| R-087 workspace root dev flags | A Yarn workspace root | scanner | high | low | The note names the gap. Backlog 0000053 holds the fix | Workspace manifests unread |
| R-088 double count | Both npm lockfiles in one folder | scanner | low | low | Each package names its lockfile | None |
| R-089 extra GitHub call | npm 6 and yarn lockfiles | scanner | medium | low | Only those forms read a manifest. A test counts the calls | None |
| R-090 manifest path escape | A crafted tree path | scanner | low | medium | Per-segment encoding and dot-segment refusal (S-004) | None |

## Recommendations

1. Ship backlog 0000053 so Yarn workspace roots get dev flags.
2. Keep fuzzing the yarn reader with real lockfiles as later rows add YAML forms.
