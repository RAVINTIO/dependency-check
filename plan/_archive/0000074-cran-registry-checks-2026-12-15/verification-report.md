---
title: "Verification Report - 0000074-cran-registry-checks"
summary: "Acceptance criteria checked by a local CLI scan against the live r-hub mirrors."
---
# Verification Report - 0000074-cran-registry-checks

## Setup

The agent wrote a scratch repo with a `renv.lock` of `jsonlite` 1.8.8, `Rcpp` 1.0.12, and Bioconductor `BiocGenerics` 0.48.1. The scan ran the CLI against live services with no token.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-135 AC-1 licence | CLI scan | verified | `Rcpp` (`GPL (>= 2)`) warned as outside the lists. `jsonlite` (`MIT + file LICENSE`) and `BiocGenerics` (`Artistic-2.0`) gave no licence finding |
| REQ-135 AC-2 maintenance | CLI scan | verified | `jsonlite` linked `jeroen/jsonlite` and gave "OpenSSF Scorecard 2.9 of 10, below 3". The archived-repo warn rests on `r-registry.test.mjs` |
| REQ-135 AC-3 failed read | Test | verified | A failed read gave an `info` maintenance finding and no licence finding |
| NFR-153 one read | Test | verified | The licence test made one mirror read for one package |
| NFR-154 stability | Test | verified | The full suite passed in a clean clone, 1521 passed and 0 failed |

Not verifiable: none.
