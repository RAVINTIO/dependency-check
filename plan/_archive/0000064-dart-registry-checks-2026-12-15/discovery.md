---
title: "Discovery - 0000064-dart-registry-checks"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000064-dart-registry-checks

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000063-swift-registry-checks-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #54) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.47.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0039 (Pub adapter), ADR-0053 (PyPI client shape), ADR-0054 (release-data clients).
- Baseline: clean-clone `npm test`, 1500 passed, 0 failed.
- Backlog: this row closes entry 0000064.

### pub.dev API

- deps.dev holds no Pub system.
- `GET https://pub.dev/api/packages/{name}` serves `isDiscontinued` and a `versions` list with no token. Each version holds its `pubspec`, and a retracted version holds `retracted: true`.
- `GET https://pub.dev/api/packages/{name}/score` serves `tags`. `http` reads `license:bsd-3-clause`, `license:fsf-libre`, and `license:osi-approved`.
- The licence tags describe the latest version, not each version.
- `pubspec-lock.mjs` gives hosted packages a null `resolved` and git packages a `git+` one. It drops the hosted URL.
