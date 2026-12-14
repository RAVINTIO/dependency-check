---
title: "Discovery - 0000049-r"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000049-r

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000048-scala-2026-12-14` |
| Git pre-flight | `feat/0000049-r starts at origin/main (PR #36) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.30.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0012 (hash check), ADR-0026 (exit 4 for an unread lockfile).
- Baseline: clean-clone `npm test`, 1405 passed, 0 failed.
- Backlog: open entries 0000053 and 0000055 to 0000067. Decide each one.

### renv lockfiles

- Source: the renv JSON schema (`inst/schema/draft-07.renv.lock.schema.json`) and the renv vignette.
- `renv.lock` is JSON with `R`, `Bioconductor`, `Python`, and `Packages` keys. `Packages` maps each name to a record.
- A record holds `Package`, `Version`, `Source`, and `Hash`. `Source` reads `Repository`, `GitHub`, `Bioconductor`, or a local path.
- A `GitHub` record adds `RemoteUsername`, `RemoteRepo`, and `RemoteSha`.
- Newer renv versions copy DESCRIPTION fields into the record, `License` among them.
- `Hash` is an MD5 digest that renv computes from the DESCRIPTION file. It is not a hash of the package archive.
- The file marks no direct dependency.
- OSV names the ecosystem `CRAN`. `commonmark` 0.2 gets advisories such as RSEC-2023-6. Bioconductor packages use a separate OSV ecosystem.
- The purl reads `pkg:cran/name@version`.
