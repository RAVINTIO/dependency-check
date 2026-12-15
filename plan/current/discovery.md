---
title: "Discovery - 0000057-rust-registry-checks"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000057-rust-registry-checks

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000056-go-registry-checks-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #48) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.41.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0032 (Rust adapter), ADR-0045 (C++ checks), ADR-0053 (PyPI checks), ADR-0054 (Rust checks).
- Baseline: clean-clone `npm test`, 1476 passed, 0 failed.
- Backlog: this row closes entry 0000056.

### deps.dev version data

- `GET https://api.deps.dev/v3/systems/cargo/packages/{name}/versions/{version}` serves crates with no token.
- `serde` 1.0.190 reads `licenses: ["Apache-2.0 OR MIT"]` and a `SOURCE_REPO` link to `https://github.com/serde-rs/serde`.
- `serde_derive` 1.0.31, which crates.io lists as yanked, reads `isDeprecated: true` and `deprecatedReason: "yanked"`.
- ADR-0054 built `depsdev-versions.mjs` for any deps.dev system. The `infos` map in `scan.mjs` takes one client per ecosystem.
