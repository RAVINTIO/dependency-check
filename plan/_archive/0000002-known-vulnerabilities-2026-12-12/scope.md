---
title: "Scope - known-vulnerabilities"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.1.0"
---
# Scope - known-vulnerabilities

**Feature:** 0000002-known-vulnerabilities
**Version:** 0.2.0

## In Scope
- An OSV client with batch query, paging, record fetch, a run-wide cache, and a 30-second timeout.
- The optional `prepare` step on checks.
- The `known-vulnerability` check with the severity policy, the malicious rule, and the fix version.
- An npm version comparison helper.
- The optional `advisory` object on findings in both reports.

## Out of Scope
- EPSS, the CISA KEV list, and breaking-change flags. Roadmap row 3 adds them.
- Reachability. Roadmap row 12 adds it.
- Direct NVD queries. OSV carries NVD aliases.
- An availability target for a local CLI.

## Deferred
- CVSS vector scoring for advisories without a GitHub severity. It blocks finer scoring of those advisories until a later row adds it.
