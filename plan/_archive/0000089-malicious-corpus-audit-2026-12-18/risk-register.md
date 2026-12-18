---
title: "Risk Register - malicious-corpus-audit"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.69.0"
---
# Risk Register - malicious-corpus-audit

**Feature:** 0000089-malicious-corpus-audit
**Version:** 0.69.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-214 | security | The audit fetches malicious package code | low | high | The audit turns off source and capability diffs, so it reads metadata only | open |
| R-215 | technical | Registries remove malware fast, so corpus versions stop resolving | high | medium | The audit reports what a scan sees. A removed version is a signal on its own | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-080 | The newest OSV malware records stand for malware a scan meets before its advisory | The audit misjudges the gap size | open |
