---
title: "Security Report - 0000055-pypi-registry-checks"
summary: "Security review of the PyPI client and the two new lockfile parsers."
---
# Security Report - 0000055-pypi-registry-checks

## Findings

| ID | Finding | Location | Severity | Mitigation |
|----|---------|----------|----------|------------|
| S-001 | A crafted package name shapes the PyPI request path | `src/scanner/lib/pypi-info.mjs` | Low | The client checks the name and version against strict patterns, rejects `..`, and encodes both. A test checks it |
| S-002 | A large PyPI body exhausts memory | `src/scanner/lib/pypi-info.mjs` | Low | `readJson` caps each body at 5 MB |
| S-003 | A token reaches PyPI | `src/scanner/lib/pypi-info.mjs` | Low | The client sends no headers. A test asserts no `authorization` header |
| S-004 | A crafted lockfile breaks the parse | `src/scanner/lib/python-lock.mjs` | Low | The TOML subset reader and `checkEntry` reject bad tables, names, and versions |
| S-005 | Release text reaches the report | `src/scanner/lib/pypi-info.mjs` | Low | `cleanLicence` keeps printable text of 256 characters at most |

## Risk register cross-check

- R-147: mitigated by the per-run cache.
- R-148: mitigated, as S-001 records.

## Overall

Overall risk: low. No critical or high finding.
