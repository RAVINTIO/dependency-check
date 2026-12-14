---
title: "Risk Register - r"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.31.0"
---
# Risk Register - r

**Feature:** 0000049-r
**Version:** 0.31.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-127 | operational | An R package repo with no committed `renv.lock` gets no report | high | medium | The docs say so | open |
| R-128 | security | A Bioconductor package gets no record, so its advisories go unseen | medium | medium | The docs say so. A backlog entry covers it | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-042 | The renv `Hash` covers DESCRIPTION, not the archive | None, as the scanner reports it as no archive hash | open |
