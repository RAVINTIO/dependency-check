---
title: "Risk Register - weekly-download-sources"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.62.0"
---
# Risk Register - weekly-download-sources

**Feature:** 0000082-weekly-download-sources
**Version:** 0.62.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-199 | operational | pypistats.org allows 60 calls a minute | medium | low | Only young packages read it, each name once per run, and a refused read leaves downloads null | open |
| R-200 | technical | A young PyPI package with few downloads loses the no-dependents warn | medium | low | The unused rule covers heavy use, as it does for npm | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-073 | pypistats.org keeps its `recent` endpoint | A PyPI package falls back to the no-dependents rule | open |
