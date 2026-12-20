---
title: "Discovery - 0000096-security-hardening"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000096-security-hardening

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000094-swift-live-fixtures-2026-12-19` |
| Git pre-flight | `feat/0000096-security-hardening starts at origin/main (PR #86) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.72.0`.
- Constraining ADRs: ADR-0090 (code improvement roadmap).
- Baseline: clean-clone `npm test`, 1614 passed, 0 failed.
- Backlog: 0000095 left for a later malware row. It does not serve this row.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).

### Audit findings

- sbt-classpath.mjs:25 `JAR` regex takes 649 ms on 40k characters, growing faster than linear.
- scan.mjs:157 opens local lockfiles without `O_NOFOLLOW`. lockfile-search.mjs:91 collects any entry by name.
- yarn-lock.mjs:95 builds `fields: {}`.
- cpp-ports and pubspec-lock put names into URLs unencoded. Hex, NuGet, and repo-archive paths rely on regexes or trust.
- github.mjs:154, source-tree.mjs:132, and the Swift client send a token with default redirects.
- bin/dependency-check.mjs:275 logs without `redact`. http-cache.mjs:49 buffers a whole body before its cap.
