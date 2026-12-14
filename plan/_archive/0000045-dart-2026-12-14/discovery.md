---
title: "Discovery - 0000045-dart"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000045-dart

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000044-swift-2026-12-14` |
| Git pre-flight | `feat/0000045-dart starts at origin/main (PR #32) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.26.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0026 (exit 4 for an unread lockfile), ADR-0038 (Swift adapter).
- Baseline: clean-clone `npm test`, 1382 passed, 0 failed.
- Backlog: open entries 0000053 and 0000055 to 0000063. Decide each one.

### Pub lockfiles

- Sample: `pubspec.lock` from `flutter/gallery`, with 105 packages.
- The file is YAML from a fixed generator. A `packages` map holds one block per package, and an `sdks` map follows.
- Each block holds `dependency`, `description`, `source`, and `version`.
- `dependency` reads `direct main`, `direct dev`, `direct overridden`, or `transitive`.
- `source` reads `hosted`, `git`, `path`, or `sdk`. A hosted `description` holds `name`, `sha256`, and `url`.
- A git `description` holds `url`, `ref`, `resolved-ref`, and `path`.
- OSV names the ecosystem `Pub`. `http` 0.12.0 gets advisory GHSA-4rgh-jx4f-qfcq.
- The purl reads `pkg:pub/name@version`.
