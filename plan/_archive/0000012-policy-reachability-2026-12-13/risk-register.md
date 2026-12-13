---
title: "Risk Register - policy-reachability"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.13.0"
---
# Risk Register - policy-reachability

**Feature:** 0000012-policy-reachability
**Version:** 0.13.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-075 | operational | The import reader misses a computed load | medium | low | The rule gives 10 points and never warns alone | open |
| R-076 | security | A hostile archive exhausts memory or time | low | medium | Byte, file count, and file size caps stop the read | open |
| R-077 | security | The token reaches the archive host | low | high | A manual redirect with no Authorization header, and a test on the headers | open |
| R-078 | security | An allowlist entry hides a real threat | low | high | A block finding keeps the block, and the score stays in the report | open |
| R-079 | security | A link in a scanned folder leads the walk outside it | low | medium | The walk uses lstat and never follows a link | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-020 | Most repos load runtime packages with static specifiers | A computed load gets 10 points | open |
| A-021 | GitHub keeps redirecting the archive request to another host | The reader reads the first answer when it holds the archive | open |
