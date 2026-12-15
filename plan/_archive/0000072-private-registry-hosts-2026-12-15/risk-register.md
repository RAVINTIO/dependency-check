---
title: "Risk Register - private-registry-hosts"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.52.0"
---
# Risk Register - private-registry-hosts

**Feature:** 0000072-private-registry-hosts
**Version:** 0.52.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-178 | security | A private name still meets OSV advisories of a public package by name | medium | low | The docs name the gap | open |
| R-179 | security | A crafted host URL in `pubspec.lock` lands in the report | low | low | The parser keeps only `http` and `https` URLs, and the report escapes text | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-063 | A pub.dev mirror uses its own host | A mirror entry skips the public data | open |
