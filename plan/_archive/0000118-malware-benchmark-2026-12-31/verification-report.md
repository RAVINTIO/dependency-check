---
title: "Verification Report - 0000118-malware-benchmark"
summary: "Each acceptance criterion checked by tests and measurement."
---
# Verification Report - 0000118-malware-benchmark

## Setup

The agent ran the benchmark tests, the benchmark check, the full suite, and the type check.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| REQ-181 AC-1: scores | Unit tests | verified | `score` counts true and false positives, false negatives, precision, and recall |
| REQ-181 AC-2: floors | Unit tests and `npm test` | verified | `checkFloors` names each rule under its floor, and the corpus meets every floor |
| NFR-227: safety | Review | verified | Samples are `.txt` text, read with `readFileSync` only |
| NFR-228: speed | Test time | verified | The benchmark tests run in under 1 second |
