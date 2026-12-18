---
title: "Risk Register - live-fixture-verification"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.68.0"
---
# Risk Register - live-fixture-verification

**Feature:** 0000088-live-fixture-verification
**Version:** 0.68.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-212 | technical | Fixtures age while the live API changes | medium | low | Each fixture names its record time, and the recorder reruns in one command | open |
| R-213 | operational | The replay test reaches the network | low | medium | The fake fetch throws on any URL the fixture lacks | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-079 | deps.dev keeps the fields the client reads | A recorder rerun shows the change | open |
