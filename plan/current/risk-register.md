---
title: "Risk Register - runtime-redirect"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.92.0"
---
# Risk Register - runtime-redirect

**Feature:** 0000120-runtime-redirect
**Version:** 0.92.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-255 | accuracy | Folding adds a false warning | low | medium | Outside-URL test and the young sole-maintainer gate | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-103 | The URL comes from same-file literals | A fetched URL still passes | open |
