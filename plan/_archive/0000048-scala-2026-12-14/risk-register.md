---
title: "Risk Register - scala"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.30.0"
---
# Risk Register - scala

**Feature:** 0000048-scala
**Version:** 0.30.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-125 | operational | An sbt repo without the lock plugin gets no report | high | medium | The docs say so. A backlog entry covers a resolver | open |
| R-126 | technical | A later plugin format fails to read | low | low | The scan exits 4 and names the file | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-041 | The plugin keeps `lockVersion` 1 for this format | A later format raises a lockfile error until an adapter update | open |
