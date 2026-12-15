---
title: "Verification Report - 0000068-bioconductor-packages"
summary: "Acceptance criteria checked by scanning an R project with Bioconductor packages."
---
# Verification Report - 0000068-bioconductor-packages

## Setup

The agent wrote an `renv.lock` with one CRAN package and two Bioconductor packages. One used `Source: Bioconductor` with a `git.bioconductor.org` URL. The other used `Repository: BioCsoft`. The agent ran `dependency-check scan --path {dir} --no-source-diff` with no token. It also sent a live OSV query for `limma` through the OSV client.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-111 AC-1 records | CLI run | verified | `Biobase` and `limma` read ecosystem `bioconductor`. `jsonlite` reads `cran` |
| REQ-111 AC-2 OSV query | Live call | verified | The query named ecosystem `Bioconductor`, and OSV answered with no error |
| REQ-111 AC-3 commit URL | Parser run | verified | `Biobase` resolved to its `git.bioconductor.org` commit. The report has no `resolved` field |
| REQ-112 AC-1 SBOM URL | CLI run | verified | The SBOM holds `pkg:bioconductor/Biobase@2.62.0` and `pkg:bioconductor/limma@3.58.1` |
| REQ-112 AC-2 integrity | CLI run | verified | Each Bioconductor record holds one `integrity-missing` finding, and decision `allow` |
| REQ-112 AC-3 local scan | CLI run | verified | Exit 0. Decisions: allow 3 |
| NFR-117 stability | Test | verified | The full suite passed in a clean clone |
| NFR-118 feed match | Live call | verified | As in REQ-111 AC-2 |
