---
title: "Verification Report - 0000122-exfiltration"
summary: "Each acceptance criterion checked by running the code and the benchmark."
---
# Verification Report - 0000122-exfiltration

## Setup

The agent ran `sendsSecrets` from a scratch script over all 23 corpus samples. It also ran the benchmark CLI, the new tests, the full suite in a clean clone, and the type check.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-185 AC-1: find a secret sent to the network | Script over the corpus | verified | m07, m08, and m09 gave true. All 11 benign samples gave false, b10 and b11 included |
| REQ-185 AC-2: block the install file | Tests with built tarballs and a stub registry | verified | A `postinstall` file and inline `node -e` code list their file. The check blocks at 100 points |
| REQ-185 AC-3: score the rule | `node src/scanner/tools/benchmark.mjs --check` | verified | `exfiltration` precision 1, recall 1. Exit 0 |
| NFR-235: safety | Review | verified | The rule reads tokens and runs no package code |
| NFR-236: cost | Unit test | verified | A version with no install script reads no tarball |
