---
title: "Discovery - 0000044-swift"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000044-swift

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000043-java-maven-2026-12-14` |
| Git pre-flight | `feat/0000044-swift starts at origin/main (PR #31) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.25.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0026 (exit 4 for an unread lockfile), ADR-0037 (Maven resolver).
- Baseline: clean-clone `npm test`, 1376 passed, 0 failed.
- Backlog: open entries 0000053, 0000055, 0000056, 0000057, 0000058, 0000059, 0000060, 0000061, 0000062. Decide each one.

### SwiftPM lockfiles

- Sample: `Package.resolved` from `realm/SwiftLint`, with 9 pins. Most Swift libraries do not commit the file.
- The file is JSON. Version 1 nests `pins` under `object`, with `package` and `repositoryURL` keys.
- Versions 2 and 3 list `pins` at the top, with `identity`, `kind`, `location`, and `state` keys.
- `state` holds a `revision` commit and, for a tagged pin, a `version`. A branch pin holds `branch` and no version.
- `kind` reads `remoteSourceControl`, `localSourceControl`, `fileSystem`, or `registry`.
- The file marks no direct dependency and holds no hash. `Package.swift` is Swift code.
- OSV names the ecosystem `SwiftURL` and the package by its URL with no scheme, as in `github.com/apple/swift-nio`.
- OSV matches the name with case. `github.com/Apple/swift-nio` gets 0 advisories, and the lowercase form gets 5.
- The purl reads `pkg:swift/github.com/apple/swift-nio@version`.
