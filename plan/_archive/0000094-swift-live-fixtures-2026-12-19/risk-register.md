---
title: "Risk Register - swift-live-fixtures"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.72.0"
---
# Risk Register - swift-live-fixtures

**Feature:** 0000094-swift-live-fixtures
**Version:** 0.72.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-221 | technical | The deps.dev time is later than the repo creation, so an old repo reads as young | medium | low | The no-stars warn also needs 0 stars and 0 forks | open |
| R-222 | operational | deps.dev lacks a small Swift repo | medium | low | The GitHub error stands, as before | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-083 | deps.dev keeps Go module records for Swift repos on GitHub | The GitHub error stands | open |
