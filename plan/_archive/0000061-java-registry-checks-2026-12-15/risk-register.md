---
title: "Risk Register - java-registry-checks"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.46.0"
---
# Risk Register - java-registry-checks

**Feature:** 0000061-java-registry-checks
**Version:** 0.46.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-161 | operational | A large Java project spends one deps.dev read per Maven package version | medium | low | The client caches each version for the scan | open |
| R-162 | security | A crafted Maven package name shapes the deps.dev request path | low | medium | The client checks the path and version and encodes both | open |
| R-163 | security | A crafted `verification-metadata.xml` exhausts the reader | low | medium | The reader caps the file size, scans with linear patterns, and checks each hash length | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-057 | deps.dev lists every licence that applies to a version | A tier may differ | open |
