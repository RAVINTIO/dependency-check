---
title: "Risk Register - go-swift-reputation"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.61.0"
---
# Risk Register - go-swift-reputation

**Feature:** 0000081-go-swift-reputation
**Version:** 0.61.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-196 | technical | A new internal Go module has no stars by nature | medium | low | The warn carries 5 points only, below the default threshold | open |
| R-197 | operational | GitHub rate-limits Swift reads with no token | medium | low | A failed read gives an `info` finding, and each repo reads once per run | open |
| R-198 | security | The scan token reaches a host other than the GitHub API | low | high | The Swift client sends the token only to the configured GitHub API base | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-072 | deps.dev keeps `starsCount` and `forksCount` in its project record | A Go package gets no finding | open |
