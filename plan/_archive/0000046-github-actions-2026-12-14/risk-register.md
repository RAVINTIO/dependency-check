---
title: "Risk Register - github-actions"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.28.0"
---
# Risk Register - github-actions

**Feature:** 0000046-github-actions
**Version:** 0.28.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-121 | technical | A major tag such as `v44` compares as `44.0.0`, so a later fixed patch still warns | medium | low | The docs say so, and a commit pin with a tag comment avoids it | open |
| R-122 | security | A commit pin with no tag comment gets no advisory match | medium | medium | The docs say so. A backlog entry covers commit lookup | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-039 | OSV keeps answering version queries for this ecosystem with no advisory | None, as the scanner matches ranges itself | open |
