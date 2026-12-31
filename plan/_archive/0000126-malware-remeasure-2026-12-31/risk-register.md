---
title: "Risk Register - malware-remeasure"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.98.0"
---
# Risk Register - malware-remeasure

**Feature:** 0000126-malware-remeasure
**Version:** 0.98.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-267 | technical | A live false positive appears | medium | medium | File a backlog entry and record it in ADR-0110 | open |
| R-268 | operational | A registry rate-limits the study | low | low | 8 reads at a time, and a failed read counts as unread | open |
| R-269 | security | A sampled archive is malicious | high | low | Bytes stay in memory under the `tarball.mjs` caps, and no code runs | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-109 | The registry endpoints stay open | A set records as unread | open |
