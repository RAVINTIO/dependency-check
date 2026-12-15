---
title: "Discovery - 0000079-depsdev-reputation"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000079-depsdev-reputation

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000078-pub-hex-reputation-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #66) plus the record commit` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.58.0`.
- Constraining ADRs: ADR-0022 (reputation), ADR-0054 (deps.dev release data), ADR-0070 (registry-data clients), ADR-0072 (pub and Hex).
- Baseline: clean-clone `npm test`, 1533 passed, 0 failed.
- Backlog: none open. This row comes from goal item 1.

### Registry data sources

- deps.dev serves the publish time of every version at `/v3/systems/{system}/packages/{name}`.
- deps.dev serves `dependentCount` for a version at `/v3alpha/systems/{system}/packages/{name}/versions/{version}:dependents` for PyPI, Maven, and NuGet.
- deps.dev answers `dependents not found` for Go modules, and it holds no Swift packages.
- No allowed host serves download counts for PyPI, Maven, or NuGet, so the spike and unused rules have no input.
