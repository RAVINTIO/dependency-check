---
title: "Risk Register - cran-registry-checks"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.54.0"
---
# Risk Register - cran-registry-checks

**Feature:** 0000074-cran-registry-checks
**Version:** 0.54.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-182 | technical | The Bioconductor `devel` licence differs from the pinned release | low | low | The docs say Bioconductor data comes from `devel` | open |
| R-183 | technical | The r-hub mirror lags CRAN | low | low | A missing tag gives no finding | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-065 | The r-hub mirror tags each CRAN version | A version without a tag gets no finding | open |
