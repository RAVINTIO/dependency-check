---
title: "Risk Register - hex-registry-checks"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.49.0"
---
# Risk Register - hex-registry-checks

**Feature:** 0000066-hex-registry-checks
**Version:** 0.49.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-169 | security | A crafted package name shapes the hex.pm request path | low | medium | The client checks the name with the Hex name pattern and encodes it | open |
| R-170 | technical | A private-host package shares a name with a hex.pm package | low | low | The docs state that hex.pm answers for every Hex package | open |
| R-171 | technical | The package licence differs from the locked version | medium | low | The docs state that the licence comes from the package, not the version | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-060 | The package licence matches the locked version | A tier may differ | open |
