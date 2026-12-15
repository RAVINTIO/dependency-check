---
title: "Risk Register - dotnet-registry-checks"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.45.0"
---
# Risk Register - dotnet-registry-checks

**Feature:** 0000060-dotnet-registry-checks
**Version:** 0.45.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-159 | operational | A large .NET project spends one deps.dev read per NuGet package version | medium | low | The client caches each version for the scan | open |
| R-160 | security | A crafted NuGet package name shapes the deps.dev request path | low | medium | The client checks the path and version and encodes both | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-056 | deps.dev lists every licence that applies to a version | A tier may differ | open |
