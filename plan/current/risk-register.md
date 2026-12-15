---
title: "Risk Register - dart-registry-checks"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.48.0"
---
# Risk Register - dart-registry-checks

**Feature:** 0000064-dart-registry-checks
**Version:** 0.48.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-166 | security | A crafted package name shapes the pub.dev request path | low | medium | The client checks the name with the Pub name pattern and encodes it | open |
| R-167 | technical | A private-host package shares a name with a pub.dev package | low | low | The docs state that pub.dev answers for every hosted package | open |
| R-168 | technical | The latest version licence differs from the locked version | medium | low | The docs state that the licence tags describe the latest version | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-059 | The latest version licence matches the locked version | A tier may differ | open |
