---
title: "Risk Register - rust"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.20.0"
---
# Risk Register - rust

**Feature:** 0000038-rust
**Version:** 0.20.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-105 | operational | A dev-only crate reads runtime, so its advisories weigh in full | high | low | Runtime is the strict side | open |
| R-106 | technical | A later Cargo lockfile version changes fields | low | medium | An unknown version fails closed with exit 4 | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-031 | Every Cargo lockfile fits the TOML subset | The file reads unread with exit 4 | open |
