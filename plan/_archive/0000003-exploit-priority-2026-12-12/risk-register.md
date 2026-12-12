---
title: "Risk Register - exploit-priority"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.2.0"
---
# Risk Register - exploit-priority

**Feature:** 0000003-exploit-priority
**Version:** 0.3.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-010 | operational | The KEV file moves or changes shape on GitHub | low | medium | A failure becomes an info finding, and the OSV weight stays | open |
| R-011 | technical | EPSS changes its response shape or its page size | low | medium | Fixtures come from live answers. A failure becomes an info finding. | open |
| R-012 | security | A crafted feed answer injects text into the report | low | medium | Numbers parse with `Number` and range checks. Only filtered CVE ids reach the reason. | open |
| R-013 | security | The GitHub token reaches EPSS or KEV | low | high | The feed clients use `osvFetch` and send no `Authorization` header. A test inspects every request. | open |
| R-014 | operational | A KEV listing blocks a package that has no fix yet | medium | medium | The reason names KEV and the fix state, so the owner can act. The decision is deliberate. | accepted |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-004 | OSV records name their CVE as the id or an alias | That advisory keeps its OSV weight alone | open |
