---
title: "Discovery - 0000060-dotnet-registry-checks"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000060-dotnet-registry-checks

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000059-php-registry-checks-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #51) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.44.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0035 (NuGet adapter), ADR-0045 (C++ checks), ADR-0053 (PyPI checks), ADR-0054 (.NET checks).
- Baseline: clean-clone `npm test`, 1487 passed, 0 failed.
- Backlog: this row closes entry 0000056.

### deps.dev version data

- `GET https://api.deps.dev/v3/systems/nuget/packages/{name}/versions/{version}` serves NuGet packages with no token.
- `Newtonsoft.Json` 13.0.1 reads `licenses: ["MIT"]` and a `SOURCE_REPO` link to `https://github.com/JamesNK/Newtonsoft.Json`.
- `Microsoft.Azure.KeyVault` 3.0.5 reads `isDeprecated: true` and `deprecatedReason: "Legacy"`, which mirrors the NuGet deprecation.
- deps.dev folds names to lower case, and answers for mixed-case names.
- ADR-0054 built `depsdev-versions.mjs` for any deps.dev system. `releaseInfoClients` in `scan.mjs` takes one client per ecosystem.
