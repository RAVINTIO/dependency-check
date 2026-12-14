---
title: "Verification Report - 0000049-r"
summary: "Acceptance criteria checked by scanning renv lockfiles."
---
# Verification Report - 0000049-r

## Setup

No public `renv.lock` was reachable through the session proxy. The agent wrote one from the renv schema and vignette. It holds `commonmark` 0.2 from CRAN with a licence, `mime` from GitHub, and `Biobase` from Bioconductor. It also wrote one with no `Packages` map. It ran `dependency-check scan --path {dir}` with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| AC-1 records | CLI run | verified | 2 records. `Biobase` gave none. The SBOM lists the `commonmark` licence |
| AC-2 commit and note | Test | verified | `renv-lock.test.mjs` checks the GitHub commit URL and the note |
| AC-3 R checks | CLI run | verified | `commonmark` 0.2 warned on RSEC-2023-6 with the DESCRIPTION hash info finding. The SBOM lists `pkg:cran` URLs |
| NFR-108 fail closed | CLI run | verified | Exit 4 for a file with no `Packages` map |
| NFR-107 stability | Test | verified | The full suite passed in a clean clone |

Not verifiable: a scan of a real project lockfile, and a GitHub-mode scan, as the session proxy refuses GitHub API repo reads.
