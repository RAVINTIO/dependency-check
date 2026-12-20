---
title: "Security Report - 0000096-security-hardening"
summary: "Security review of the hardening fixes."
---
# Security Report - 0000096-security-hardening

## Summary

Overall risk: low. No critical or high finding remains.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | denial-of-service | scanner | The sbt classpath regex backtracked on hostile output | Split entries and use an anchored regex | mitigated |
| S-002 | medium | path-traversal | scanner | Local lockfile reads followed links out of the root | Open with `O_NOFOLLOW` | mitigated |
| S-003 | low | data-exposure | scanner | Token reads followed redirects by default | Follow only same-origin redirects | mitigated |
| S-004 | low | injection | scanner | Some URL parts went unencoded | Encode or validate each part | mitigated |
| S-005 | low | denial-of-service | scanner | The read cache buffered a whole body before its cap | Stream and stop at the cap | mitigated |
| S-006 | informational | path-traversal | scanner | `O_NOFOLLOW` checks only the last path part, and Windows lacks it | Recorded in ADR-0091 | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-223: accepted. The skip reason names the cause.
- R-224: mitigated. A test checks a valid classpath in full.
