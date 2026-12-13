---
title: "Risk Register - ruby"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.21.0"
---
# Risk Register - ruby

**Feature:** 0000039-ruby
**Version:** 0.21.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-107 | operational | A dev-only gem reads runtime, so its advisories weigh in full | high | low | Runtime is the strict side | open |
| R-108 | technical | A gem version with a `-` reads short | low | medium | RubyGems versions use `.` for prerelease parts | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-032 | A gem version holds no `-` | A version reads short | open |
