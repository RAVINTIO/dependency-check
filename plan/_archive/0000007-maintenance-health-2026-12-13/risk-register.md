---
title: "Risk Register - maintenance-health"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.8.0"
---
# Risk Register - maintenance-health

**Feature:** 0000007-maintenance-health
**Version:** 0.8.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-053 | operational | Lone maintainers and low Scorecards flood the report | high | low | Each adds 5 points and never warns alone | open |
| R-054 | operational | A stale Scorecard marks an active repo as idle | high | low | Idle counts only with no release in 730 days. A Scorecard over 365 days old counts for nothing. | open |
| R-055 | security | Hostile deprecation text reaches the report | low | medium | The cache keeps a boolean, and reasons carry constants | open |
| R-056 | operational | deps.dev fails or rate-limits a large scan | low | low | One call per repo, 8 at once, a run-wide stop, and info findings | open |
| R-057 | security | A token reaches deps.dev | low | high | The client uses `osvFetch` with only an `Accept` header | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-015 | A Scorecard can lag by months | None, as an idle repo counts only with no release in 2 years | open |
