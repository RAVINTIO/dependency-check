---
title: "Security Report - 0000093-young-npm-malware-block"
summary: "Security review of the young npm malware rule and its study script."
---
# Security Report - 0000093-young-npm-malware-block

## Summary

Overall risk: low. No critical or high finding. The rule reads fields of a packument that the check already fetched. It sends no new request.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | config | scanner | Young malware with no install script still gets only a `warn` | Backlog 0000095 records a tarball signal for it | accepted |
| S-002 | low | config | scanner | A publisher can lift the block by adding a second maintainer | The two age warns and the sole-maintainer warn still apply. ADR-0088 records the trade-off | accepted |
| S-003 | informational | data-exposure | scanner | `young-study.mjs` sends package names to npm search, npm, and OSV | It runs only by hand, outside `npm test`, and sends no lockfile data | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-219: mitigated in part. The study measured 17 of 412, and the block ends at 7 days.
- R-220: open, with backlog 0000095.
