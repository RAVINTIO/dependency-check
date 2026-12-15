---
title: "Discovery - 0000066-hex-registry-checks"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000066-hex-registry-checks

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000064-dart-registry-checks-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #55) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.48.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0041 (Hex adapter), ADR-0053 (PyPI client shape), ADR-0054 (release-data clients).
- Baseline: clean-clone `npm test`, 1503 passed, 0 failed.
- Backlog: this row closes entry 0000066.

### hex.pm API

- deps.dev holds no Hex system.
- `GET https://hex.pm/api/packages/{name}` serves `meta.licenses`, `meta.links`, and `retirements` with no token.
- `poison` reads `licenses: ["0BSD"]` and a `GitHub` link to `https://github.com/devinus/poison`.
- `retirements` maps each retired version to a reason and a message.
- The licences describe the package, not each version.
- `mix-lock.mjs` gives Hex packages a null `resolved` and git packages a `git+` one. It drops the repo name of a private Hex organisation.
