---
title: "Risk Register - hackage-registry-checks"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.55.0"
---
# Risk Register - hackage-registry-checks

**Feature:** 0000075-hackage-registry-checks
**Version:** 0.55.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-184 | technical | Hackage changes the `preferred` JSON form | low | low | A failed parse gives no deprecation warn | open |
| R-185 | operational | A large Stack project adds two reads per package | low | low | The client caches each read per scan | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-066 | Hackage keeps the `preferred` JSON form | Deprecated versions give no warn | open |
