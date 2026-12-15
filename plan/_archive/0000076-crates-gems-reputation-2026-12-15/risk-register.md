---
title: "Risk Register - crates-gems-reputation"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.56.0"
---
# Risk Register - crates-gems-reputation

**Feature:** 0000076-crates-gems-reputation
**Version:** 0.56.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-186 | operational | crates.io refuses or rate-limits the scanner | medium | low | A failed read gives an `info` finding | open |
| R-187 | technical | A yanked crate version leaves the index | low | low | A missing version gives an `info` finding | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-067 | crates.io keeps 90 days of daily downloads in `/downloads` | The spike rule gets no input | open |
