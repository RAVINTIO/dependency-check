---
title: "Discovery - 0000056-go-registry-checks"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000056-go-registry-checks

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000055-pypi-registry-checks-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #47) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.40.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0031 (Go adapter), ADR-0045 (C++ checks), ADR-0053 (PyPI checks).
- Baseline: clean-clone `npm test`, 1472 passed, 0 failed.
- Backlog: this row closes entry 0000056.

### deps.dev version data

- `GET https://api.deps.dev/v3/systems/go/packages/{name}/versions/{version}` serves Go modules with no token.
- `github.com/gin-gonic/gin` v1.9.1 reads `licenses: ["MIT"]`, `isDeprecated: false`, and a `SOURCE_REPO` link to `https://github.com/gin-gonic/gin`.
- The same endpoint serves the `cargo`, `nuget`, `maven`, `pypi`, and `npm` systems.
- The PyPI checks of ADR-0053 take one client with `info(pkg)` that returns `{found, license, homepage, yanked}`. A Go client of the same shape fits both checks.
