---
title: "Verification Report - 0000123-pypi-content"
summary: "Each acceptance criterion checked by running the code against PyPI and the benchmark."
---
# Verification Report - 0000123-pypi-content

## Setup

The agent ran the archive reader from a scratch script against live PyPI files. It read the sdist and first wheel of `requests` 2.32.3 and `six` 1.16.0, and the wheel of `setuptools` 75.1.0. It also ran the benchmark CLI, the new tests, the full suite in a clean clone, and the type check.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-186 AC-1: find the Python signals | Tests and live files | verified | Samples m10 and m11 hit. The 5 live files gave empty lists after the fix below |
| REQ-186 AC-2: read and block a young release | Live reads and tests with a stub client | verified | Real `.tar.gz` and `.whl` files parsed and matched their `sha256`. A missing file gave a 404 error. The check blocks at 100 points and reads no file for an old package |
| REQ-186 AC-3: score the rules | `node src/scanner/tools/benchmark.mjs --check` | verified | `install-download` and `obfuscated-install` at precision 1, recall 1. Exit 0 |
| NFR-237: safety | Tests | verified | A hash mismatch or another host rejects before any read |
| NFR-238: cost | Unit test | verified | A package 30 days old reads no file |

## Failure found by execution

The setuptools wheel ships `distutils-precedence.pth`, whose line calls `__import__`. The first rule flagged it. The fix drops `__import__` from the rule and adds the line as a test.
