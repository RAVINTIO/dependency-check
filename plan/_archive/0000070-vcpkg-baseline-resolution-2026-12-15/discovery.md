---
title: "Discovery - 0000070-vcpkg-baseline-resolution"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000070-vcpkg-baseline-resolution

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000068-bioconductor-packages-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #43) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.36.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0045 (C++ inventory), ADR-0047 (remote file read), ADR-0046 (backlog split).
- Baseline: clean-clone `npm test`, 1446 passed, 0 failed.
- Backlog: this row closes entry 0000070.

### vcpkg baseline

- `parseVcpkgJson` writes `baseline-{12 hex}` as the version of a port with no override or minimum.
- `builtin-baseline` names a 40-hex commit of the `microsoft/vcpkg` repo.
- `versions/baseline.json` at tag 2024.01.12 (commit `53bef89`) holds 186,662 bytes and 2,377 ports. 1,095 ports have a `port-version` above 0.
- Each entry holds `baseline` and `port-version`. vcpkg writes a port version as `{version}#{port-version}`.
- `raw.githubusercontent.com` serves the file at a commit path with no token. The Stackage reader already fetches from that host and caches per spec.
- The vcpkg adapter has no OSV feed, so the version feeds the report and SBOM only.
