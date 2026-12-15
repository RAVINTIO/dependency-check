---
title: "Risk Register - swift-registry-checks"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.47.0"
---
# Risk Register - swift-registry-checks

**Feature:** 0000063-swift-registry-checks
**Version:** 0.47.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-164 | security | A crafted pin name shapes the deps.dev request path | low | medium | The client takes owner and repo from a `github.com` name and the project client checks and encodes both | open |
| R-165 | technical | The repo head licence differs from the pinned version | medium | low | The docs state that the licence comes from the repo head | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-058 | The repo head licence matches the pinned version | A tier may differ | open |
