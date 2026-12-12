---
title: "Scope - exploit-priority"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.2.0"
---
# Scope - exploit-priority

**Feature:** 0000003-exploit-priority
**Version:** 0.3.0

## In Scope
- An EPSS client with batches of 100 CVEs, a run-wide cache, and a 30-second timeout.
- A KEV client that downloads the catalogue once per run, with a 30-second timeout.
- KEV and EPSS weighting of advisory findings, and the breaking-fix flag.
- An info finding when exploit data is unavailable.
- New `advisory` fields `cves`, `epss`, `kev`, and `breakingFix` in both reports.
- A cap of 8 parallel OSV record fetches, from backlog 0000021.

## Out of Scope
- Reachability. Roadmap row 12 adds it.
- CVSS vector scoring.
- Exploit data for advisories with no CVE id.
- An availability target for a local CLI.

## Deferred
- None.
