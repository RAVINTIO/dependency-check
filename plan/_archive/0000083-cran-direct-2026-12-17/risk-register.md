---
title: "Risk Register - cran-direct"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.63.0"
---
# Risk Register - cran-direct

**Feature:** 0000083-cran-direct
**Version:** 0.63.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-201 | technical | A CRAN fault answers 404 for a live package | low | medium | The warn needs the mirror to serve the package too, and it carries the deprecated points only | open |
| R-202 | operational | CRAN rate-limits reads | low | low | Each name reads once per run, and a failed read falls back to the mirror | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-074 | CRAN answers 404 only for an archived or unknown package | A live package warns as archived | open |
