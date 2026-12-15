---
title: "Discovery - 0000068-bioconductor-packages"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000068-bioconductor-packages

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000053-yarn-workspace-manifests-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #42) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.35.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0026 (adapter contract), ADR-0043 (R adapter), ADR-0046 (backlog split).
- Baseline: clean-clone `npm test`, 1440 passed, 0 failed.
- Backlog: this row closes entry 0000068.

### Bioconductor

- `renv-lock.mjs` skips each package whose `Source` reads `Bioconductor`.
- Some renv versions write `Source: Repository` with a `Repository` such as `BioCsoft`. The CRAN adapter reads those as CRAN today.
- A Bioconductor record carries `git_url` and `git_last_commit`, which point at `git.bioconductor.org`.
- OSV accepts the `Bioconductor` ecosystem. A live query for `Biobase` returned no advisory, and a wrong ecosystem name returned `invalid ecosystem`.
- The vulnerability check serves each adapter with an OSV ecosystem. The SBOM takes the purl type from the record's ecosystem id.
- A record's `ecosystem` picks its adapter. So one lockfile can feed two ecosystem ids with no change to the adapter contract.
