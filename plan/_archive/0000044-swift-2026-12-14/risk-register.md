---
title: "Risk Register - swift"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.26.0"
---
# Risk Register - swift

**Feature:** 0000044-swift
**Version:** 0.26.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-117 | operational | A Swift library with no committed `Package.resolved` gets no report | high | medium | The docs say so | open |
| R-118 | technical | A mixed-case SwiftURL advisory name goes unmatched | low | medium | The query uses lowercase, and the fix check matches without case | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-037 | OSV records SwiftURL names in lowercase | A mixed-case advisory name goes unmatched | open |
