---
title: "Risk Register - release-behaviour"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.9.0"
---
# Risk Register - release-behaviour

**Feature:** 0000008-release-behaviour
**Version:** 0.9.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-058 | operational | New maintainers and trusted publishing flood the report | high | low | A first-time publisher adds 10 points and never warns alone. GitHub Actions with provenance counts as known. | open |
| R-059 | security | Hostile script text or dependency names reach the report | low | medium | The cache keeps a digest of scripts, and names pass the npm name pattern | open |
| R-060 | operational | Packuments with thousands of versions grow the cache | medium | low | The cache keeps a digest, a name, a number, and names per version | open |
| R-061 | operational | A legit release adds an install script | low | low | It warns, which asks for a review | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-016 | The registry keeps `_npmUser` for each version | The publisher rule gives no finding | open |
