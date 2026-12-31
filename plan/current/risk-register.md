---
title: "Risk Register - malware-benchmark"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.90.0"
---
# Risk Register - malware-benchmark

**Feature:** 0000118-malware-benchmark
**Version:** 0.90.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-253 | security | A sample file gets run | low | medium | Samples are `.txt` and no test runs them | mitigated |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-101 | Hand-built samples reflect published patterns | Recall reads too high | open |
