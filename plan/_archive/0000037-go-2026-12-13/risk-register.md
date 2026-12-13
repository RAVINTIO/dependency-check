---
title: "Risk Register - go"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.19.0"
---
# Risk Register - go

**Feature:** 0000037-go
**Version:** 0.19.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-102 | technical | A pre-1.17 `go.mod` omits indirect modules | medium | medium | The direct modules still scan | open |
| R-103 | technical | A pseudo-version compares out of order in a fix hint | low | low | The advisory still shows | open |
| R-104 | security | A crafted `go.mod` line causes slow regex matching | low | medium | Patterns are anchored with no nested repeats | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-030 | A `go.mod` from Go 1.17 on lists the whole build graph | An older file misses indirect modules | open |
