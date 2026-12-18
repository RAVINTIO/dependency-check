---
title: "Discovery - 0000084-sarif-output"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000084-sarif-output

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000083-cran-direct-2026-12-17` |
| Git pre-flight | `the branch starts at origin/main (PR #74) plus the roadmap and start commits` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.63.0`.
- Constraining ADRs: ADR-0002 (zero runtime dependencies), ADR-0023 (CycloneDX SBOM per repo), ADR-0079 (roadmap split).
- Baseline: clean-clone `npm test`, 1549 passed, 0 failed.
- Backlog: none open. This row comes from goal item 2.
- Repo instructions: none.

### Output today

- A scan writes a JSON report, a Markdown report, and one CycloneDX 1.5 SBOM per scanned repo.
- `sbom.mjs` writes each SBOM to a temporary file, then links it to a free name. A clash moves the name to `-1` to `-99`.
- Each finding carries `checkId`, `severity` (`info`, `warn`, or `block`), `points`, and `reason`. A package entry carries its `lockfile` path from the repo root.
- GitHub code scanning accepts SARIF 2.1.0. Each result needs a rule id, a message, and a file location.
