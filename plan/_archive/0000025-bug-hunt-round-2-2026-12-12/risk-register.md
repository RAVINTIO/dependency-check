---
title: "Risk Register - bug-hunt-round-2"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.3.2"
---
# Risk Register - bug-hunt-round-2

**Feature:** 0000025-bug-hunt-round-2
**Version:** 0.3.2
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-018 | operational | A run-wide feed failure cache hides a feed that recovers mid-run | low | low | The info finding names the failure, and the next run retries | open |
| R-019 | technical | A 404 on a live advisory drops a real finding | low | medium | Only a 404 drops one record. Every other failure keeps the whole-repo warning. | open |
| R-020 | security | A rejected token's text reaches stderr | low | high | The CLI checks the token before any request and never quotes it | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-006 | GitHub sends `retry-after` on a secondary rate limit | A 403 without rate-limit headers still exits 2 | open |
| A-007 | OSV answers 404 for a withdrawn advisory | The repo keeps the whole-repo warning | open |
