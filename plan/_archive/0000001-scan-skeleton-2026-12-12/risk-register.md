---
title: "Risk Register - scan-skeleton"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.1.0"
---
# Risk Register - scan-skeleton

**Feature:** 0000001-scan-skeleton
**Version:** 0.1.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-001 | security | The GitHub token leaks into a report, a log line, or an error message | low | high | The client keeps the token in the header only. A test scans every output for the token value. | open |
| R-002 | operational | A large account exhausts the 5,000 calls per hour rate limit mid-scan | low | medium | The client raises `RateLimitError`, and the CLI exits 3 with the reset time | open |
| R-003 | technical | A crafted lockfile exhausts memory or injects text into the Markdown report | low | medium | The parser caps input at 50,000,000 characters. The Markdown writer escapes the pipe and backtick characters. | open |
| R-004 | technical | Feeds for rows 2 to 12 sit outside the session network allowlist | high | medium | Tests use recorded fixtures. Each later row records the hosts it needs. | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-001 | Repos keep `package-lock.json` at the root | Nested lockfiles go unscanned until a later row | open |
| A-002 | The token can list repos in every organisation that matters | An organisation with SSO enforcement hides its repos until the owner authorises the token | open |
