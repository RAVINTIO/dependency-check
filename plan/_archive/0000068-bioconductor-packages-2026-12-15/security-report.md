---
title: "Security Report - 0000068-bioconductor-packages"
summary: "Security review of the Bioconductor record parsing."
---
# Security Report - 0000068-bioconductor-packages

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted `git_url` puts a foreign host in `resolved` | `src/scanner/lib/renv-lock.mjs` | Low | Only a `git.bioconductor.org` URL with a safe name and a hex commit gives a value. A test checks a foreign host |
| S-002 | A crafted repository name routes a CRAN package to Bioconductor | `src/scanner/lib/renv-lock.mjs` | Low | The lockfile owner controls the file. The wrong feed gives no false pass beyond today's skip |
| S-003 | A note or error quotes lockfile text | `src/scanner/lib/renv-lock.mjs` | Low | Errors stay fixed strings |

## Risk register cross-check

- R-139: open and accepted. The docs say OSV holds few Bioconductor advisories.
- R-140: mitigated, as S-001 records.

## Overall

Overall risk: low. No critical or high finding.
