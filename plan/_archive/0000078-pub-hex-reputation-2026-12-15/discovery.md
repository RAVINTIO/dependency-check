---
title: "Discovery - 0000078-pub-hex-reputation"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000078-pub-hex-reputation

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000077-packagist-nuget-reputation-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #65) plus the record commit` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.57.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0022 (reputation), ADR-0066 (private pub and Hex hosts), ADR-0070 (registry-data clients).
- Baseline: clean-clone `npm test`, 1530 passed, 0 failed.
- Backlog: none open. This row comes from goal item 1.

### Registry data sources

- pub.dev serves `archive_sha256` for each version at `/api/packages/{name}`. `pubspec.lock` records the same hash.
- hex.pm serves the outer `checksum` of each release at `/api/packages/{name}/releases/{version}`. `mix.lock` records the same hash.
- hex.pm serves `downloads.week` and `inserted_at` for each package. A `depends:` search lists dependents.
- pub.dev serves a 30-day download count only, so no reputation rule has input.
- Since ADR-0066, a pub or Hex record from a private host carries `resolved`, and a public record carries none.
