---
title: "Discovery - 0000063-swift-registry-checks"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000063-swift-registry-checks

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000061-java-registry-checks-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #53) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.46.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0038 (Swift adapter), ADR-0045 (C++ checks), ADR-0054 (release-data clients).
- Baseline: clean-clone `npm test`, 1497 passed, 0 failed.
- Backlog: this row closes entry 0000063.

### deps.dev project data

- Swift pins carry SwiftURL names such as `github.com/apple/swift-nio`, from `swift-resolved.mjs`.
- deps.dev holds no Swift package system. It serves `GET /v3/projects/{github.com/owner/repo}` with no token.
- `github.com/apple/swift-nio` reads `license: "Apache-2.0"` and a Scorecard. An unknown repo answers 404.
- `depsdev.mjs` reads the project record for the Scorecard checks, with a per-run cache. It drops the `license` field.
- The project licence covers the repo head, not the pinned version.
