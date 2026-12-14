---
title: "Discovery - 0000051-cpp-inventory"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000051-cpp-inventory

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000050-haskell-2026-12-14` |
| Git pre-flight | `the branch starts at origin/main (PR #38) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.32.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0025 (C++ as an inventory with a not-assessed mark), ADR-0026 (exit 4 for an unread lockfile).
- Baseline: clean-clone `npm test`, 1419 passed, 0 failed.
- Backlog: open entries 0000053 and 0000055 to 0000069. Decide each one.

### C++ manifests

- Conan 2 writes `conan.lock` as JSON. Its `requires`, `build_requires`, and `python_requires` lists hold refs such as `zlib/1.3.1#rev%time`.
- Conan 1 lockfiles hold a `graph_lock.nodes` map. Each node holds a `ref`.
- `conanfile.txt` lists refs under `[requires]` and `[tool_requires]`. Sample: `conan-io/examples2` requires `zlib/1.3.1`.
- A Conan ref can name a version range, such as `zlib/[>=1.2 <2]`.
- vcpkg reads `vcpkg.json`. Samples: `microsoft/terminal` pins versions through `overrides`. `keepassxreboot/keepassxc` names ports with a `builtin-baseline` commit and no version.
- A vcpkg dependency can carry a `version>=` minimum.
- OSV returned 0 advisories for ConanCenter on 2026-12-13 (ADR-0025). vcpkg has no OSV ecosystem.
- ConanCenter recipes at `conan-io/conan-center-index` hold `license` and `homepage` fields. The `config.yml` file maps versions to recipe folders.
- vcpkg ports at `microsoft/vcpkg/ports/{name}/vcpkg.json` hold `license` and `homepage` fields.
- The session proxy serves both through `raw.githubusercontent.com`. deps.dev serves the Scorecard of a GitHub homepage.
- The purl type `conan` exists. vcpkg has no purl type, so vcpkg ports take `pkg:generic`.
