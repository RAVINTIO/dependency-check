---
title: "Risk Register - go-registry-checks"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.41.0"
---
# Risk Register - go-registry-checks

**Feature:** 0000056-go-registry-checks
**Version:** 0.41.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-149 | operational | A large Go project spends one deps.dev read per module version | medium | low | The client caches each version for the scan | open |
| R-150 | security | A crafted module path shapes the deps.dev request path | low | medium | The client checks the path and version and encodes both | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-052 | deps.dev lists every licence that applies to a version | A tier may differ | open |
