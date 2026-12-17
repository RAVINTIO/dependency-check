---
title: "Verification Report - 0000083-cran-direct"
summary: "Acceptance criteria checked by a live R scan and live CRAN and mirror reads."
---
# Verification Report - 0000083-cran-direct

## Setup

The agent scanned a scratch `renv.lock` with `jsonlite` 2.0.0 and `rgdal` 1.6-7 against live services with no token. It also called the CRAN client directly, with a fetch wrapper that lists each request.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-145 AC-1 current version | Live read and CLI scan | verified | `jsonlite` 2.0.0 read `MIT` from `cran.r-project.org` with no mirror request. The scan allowed it |
| REQ-145 AC-2 older version or failed read | Live read and test | verified | `jsonlite` 1.8.8 read CRAN, then the mirror tag, and gave `MIT`. The test covered a failed CRAN read, which read the mirror and set no archived flag |
| REQ-145 AC-3 archived package | CLI scan | verified | `rgdal` 1.6-7 warned `maintenance-health: package archived on CRAN`. CRAN answers 404 for it, and the mirror serves it |
| NFR-171 one CRAN read | Test | verified | Two reads of one name sent one CRAN request |
| NFR-172 stability | Clean-clone suite | verified | 1549 passed, 0 failed |

Not verifiable: none.
