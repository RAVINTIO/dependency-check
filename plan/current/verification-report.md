---
title: "Verification Report - 0000121-obfuscated-install"
summary: "Each acceptance criterion checked by running the code and the benchmark."
---
# Verification Report - 0000121-obfuscated-install

## Setup

The agent ran `hidesPayload` from a scratch script over 4 corpus samples. It also ran the benchmark CLI, the new tests, the full suite in a clean clone, and the type check.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-184 AC-1: decode a run call | Script over samples m05, m06, b04, and b06 | verified | m05 and m06 gave true. b04 (plain `execFile`) and b06 (base64 image data) gave false |
| REQ-184 AC-2: list and block | Tests with built tarballs and a stub registry | verified | A `postinstall` file and inline `node -e` code list their file. The check blocks at 100 points, and a failed read gives an info finding |
| REQ-184 AC-3: score the rule | `node src/scanner/tools/benchmark.mjs --check` | verified | `obfuscated-install` precision 1, recall 0.667. Exit 0 |
| NFR-233: safety | Review | verified | The rule folds tokens and runs no package code |
| NFR-234: cost | Unit test | verified | A version with no install script reads no tarball |
