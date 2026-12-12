---
title: "Risk Register - known-vulnerabilities"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.1.0"
---
# Risk Register - known-vulnerabilities

**Feature:** 0000002-known-vulnerabilities
**Version:** 0.2.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-005 | technical | OSV changes its response shape and the check misreads records | low | medium | Fixtures come from live records. A parse failure becomes a warn finding. | open |
| R-006 | operational | OSV is down, so every package version warns | medium | medium | The finding names the failure, and a rerun repeats the lookup | open |
| R-007 | security | A crafted OSV answer injects text into the Markdown report | low | medium | The report escapes every value. The client drops ids outside `^[A-Za-z0-9._:-]+$`. | open |
| R-008 | security | The GitHub token reaches OSV | low | high | The OSV client builds its own headers. A test asserts no OSV request holds the token. | open |
| R-009 | technical | The in-house version compare misorders a prerelease and picks a wrong fix version | medium | low | Tests cover prerelease, numeric parts, and build metadata | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-003 | GitHub-reviewed OSV records carry `database_specific.severity` | Those advisories warn at 20 points as unknown | open |
