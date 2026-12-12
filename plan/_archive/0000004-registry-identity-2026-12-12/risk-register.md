---
title: "Risk Register - registry-identity"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.4.0"
---
# Risk Register - registry-identity

**Feature:** 0000004-registry-identity
**Version:** 0.4.0
**Overall Risk Level:** medium

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-029 | security | A private package name leaks to the public registry | medium | high | Entries on another host send no request. A test checks every requested URL. | open |
| R-030 | operational | The registry rate-limits a large scan | medium | medium | At most 8 calls at once. The client stops after the first 429 or 5xx, and each package gets an info finding. | open |
| R-031 | technical | A packument exceeds the 50 MB body cap | low | low | That name gets an info finding, and the scan goes on | open |
| R-032 | security | A crafted packument injects text into the report | low | medium | Reasons carry the age as a number and never quote registry text. Report escaping applies. | open |
| R-033 | security | The GitHub token reaches the registry | low | high | Registry calls use `osvFetch` with no `Authorization` header. A test inspects every request. | open |
| R-035 | security | A forged scoped entry that the registry lacks gets info, not block | low | medium | `npm ci` fails that install. Private scoped packages answer 404 without a token. | accepted |
| R-034 | operational | Every scan of a fresh release warns for 7 days | medium | low | The warn is 20 points, so it never blocks alone. The decision is deliberate. | accepted |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-011 | The public npm registry is the source of truth for entries that resolve to it | A mirror entry gets an info finding and no identity check | open |
