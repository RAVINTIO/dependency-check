---
title: "Risk Register - registry-cache"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.66.0"
---
# Risk Register - registry-cache

**Feature:** 0000086-registry-cache
**Version:** 0.66.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-207 | security | Another user plants a cache entry that hides a malicious release | low | high | Mode 0700 folder, 0600 entries, and the cache turns off for a folder another user owns or can write | open |
| R-208 | security | A token read lands in the cache | low | high | The wrapper skips any read with an `Authorization` or `Cookie` header, and the GitHub fetch stays unwrapped | open |
| R-209 | operational | The cache fills the disk | low | low | Entries cap at 16 MiB | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-077 | One hour keeps registry data fresh enough | A scan misses a release made within the hour | open |
