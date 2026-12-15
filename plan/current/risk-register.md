---
title: "Risk Register - bioconductor-packages"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.36.0"
---
# Risk Register - bioconductor-packages

**Feature:** 0000068-bioconductor-packages
**Version:** 0.36.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-139 | operational | OSV holds few Bioconductor advisories, so most records show no finding | high | low | The docs say so | open |
| R-140 | security | A crafted `git_url` puts a foreign host in `resolved` | low | low | Only `git.bioconductor.org` URLs with safe parts give a commit URL | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-047 | `BioC` names every Bioconductor repository in renv | The record reads as CRAN | open |
