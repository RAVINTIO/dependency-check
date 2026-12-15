---
title: "Security Report - 0000059-php-registry-checks"
summary: "Security review of the Packagist client and the licence check change."
---
# Security Report - 0000059-php-registry-checks

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted package name shapes the Packagist request path | `src/scanner/lib/packagist-info.mjs` | Low | The client checks the Composer name pattern and encodes each part. A test checks it |
| S-002 | A private package name leaks to Packagist | `src/scanner/lib/packagist-info.mjs` | Low | The client skips a package whose dist or source URL names a host outside its public list. A private repo on GitHub still sends its name |
| S-003 | A token reaches Packagist | `src/scanner/lib/packagist-info.mjs` | Low | The client sends no headers. A test asserts no `authorization` header |
| S-004 | A large body exhausts memory | `src/scanner/lib/packagist-info.mjs` | Low | `readJson` caps each body at 5 MB |
| S-005 | Lockfile licence text reaches the report | `src/scanner/lib/checks/licence.mjs` | Low | `cleanLicence` keeps printable text of 256 characters at most |

## Risk register cross-check

- R-156: mitigated by the per-run cache and the body cap.
- R-157: mitigated, as S-001 records.
- R-158: partly mitigated, as S-002 records.

## Overall

Overall risk: low. No critical or high finding.
