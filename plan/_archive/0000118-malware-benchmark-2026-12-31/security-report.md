---
title: "Security Report - 0000118-malware-benchmark"
summary: "Security review of malware benchmark."
---
# Security Report - 0000118-malware-benchmark

## Summary

Overall risk: low. The corpus holds inert text that rebuilds malicious patterns. No code runs it, and its hosts use the reserved `.test` domain.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | informational | security | corpus | Samples rebuild malicious patterns | Keep them as `.txt` with `.test` hosts, as a test checks | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-253: mitigated. A test checks the hosts, and no test runs a sample.
