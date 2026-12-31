---
title: "Risk Register - exfiltration"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.94.0"
---
# Risk Register - exfiltration

**Feature:** 0000122-exfiltration
**Version:** 0.94.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-258 | technical | A benign install script that uploads a file under a credential name blocks | low | high | Row 0000126 measures the live rate | open |
| R-259 | technical | A recon word in a log string adds a hit | medium | medium | The word must sit in a `child_process` call argument | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-105 | Malware names its secret source with same-file literals | A source built from the network passes | open |
