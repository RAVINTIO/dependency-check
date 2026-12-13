---
title: "Risk Register - reputation"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.11.0"
---
# Risk Register - reputation

**Feature:** 0000010-reputation
**Version:** 0.11.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-067 | operational | A real young package spikes after a launch | medium | low | Each sign gives 10 points and stays under the threshold | open |
| R-068 | operational | Search calls hit a rate limit | medium | low | 365-day window, a run cache, and a 429 stops later calls with an info finding each. A live run of 267 young names hit a Cloudflare 429 after 24 calls. | open |
| R-069 | security | A hostile search answer injects text into the report | low | medium | The client keeps 3 whole numbers only | open |
| R-070 | security | A private name reaches the public search | low | medium | The check covers only entries that the registry identity check covers | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-018 | The search endpoint keeps its `downloads` and `dependents` fields | The check finds nothing | open |
