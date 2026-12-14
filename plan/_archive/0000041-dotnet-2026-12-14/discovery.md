---
title: "Discovery - 0000041-dotnet"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000041-dotnet

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000040-php-2026-12-13` |
| Git pre-flight | `feat/0000041-dotnet starts at origin/main (PR #28) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.22.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0026 (exit 4 for an unread lockfile), ADR-0034 (PHP adapter).
- Baseline: clean-clone `npm test`, 1356 passed, 0 failed.
- Backlog: open entries 0000053, 0000055, 0000056, 0000057, 0000058, 0000059. Decide each one.

### NuGet lockfiles

- Samples: `src/Api/packages.lock.json` and `src/Core/packages.lock.json` from `bitwarden/server`.
- The file is JSON with `version` 1 or 2. `dependencies` maps each target framework to its packages.
- A framework key may carry a runtime id, as in `net8.0/win-x64`. The same package repeats per key.
- Each package holds `type`, `resolved`, `contentHash`, and `dependencies`.
- `type` reads `Direct`, `Transitive`, `Project`, or `CentralTransitive`. Core lists 48 direct, 97 transitive, and 8 project entries.
- A `Project` entry names another project in the repo, with no version or hash.
- `contentHash` holds a base64 SHA-512 digest of the package.
- NuGet names ignore case. OSV matches `Newtonsoft.Json` and `newtonsoft.json` alike.
- OSV names the ecosystem `NuGet`. The purl type is `nuget`.
