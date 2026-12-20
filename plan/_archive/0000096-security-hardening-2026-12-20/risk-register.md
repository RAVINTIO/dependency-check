---
title: "Risk Register - security-hardening"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.73.0"
---
# Risk Register - security-hardening

**Feature:** 0000096-security-hardening
**Version:** 0.73.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-223 | operational | A user keeps a lockfile as a deliberate link | low | low | The skip reason names the cause | open |
| R-224 | technical | A stricter sbt parse drops a valid jar entry | low | medium | A test keeps the existing valid fixtures | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-084 | Node 22 supports `O_NOFOLLOW` on Linux and macOS | An `lstat` check replaces it | open |
