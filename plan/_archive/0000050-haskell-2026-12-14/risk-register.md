---
title: "Risk Register - haskell"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.32.0"
---
# Risk Register - haskell

**Feature:** 0000050-haskell
**Version:** 0.32.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-129 | security | A Stack project gets no record for its snapshot packages | high | medium | The lockfile note and the docs say so. A backlog entry covers snapshot reads | open |
| R-130 | technical | A hand-edited freeze file in another form fails to read | low | low | The scan exits 4 and names the file | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-043 | Cabal and Stack write these files in the forms the discovery shows | A hand-edited file raises a lockfile error | open |
