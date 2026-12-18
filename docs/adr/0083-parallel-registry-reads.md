---
title: "ADR 0083: Parallel registry reads"
summary: "How the scan runs check reads in parallel with a per-host cap of 8."
status: "accepted"
component: "scanner"
version: "0.67.0"
---
# ADR-0083 - Parallel registry reads

**Feature:** 0000087-parallel-registry-reads
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-18T02:38:43Z

## Context

Each check caps its own prepare reads at 4 to 8. Check prepare steps run one after another, and packages score one at a time. No cap spans checks that read the same host.

## Decision

- `limitPerHost` wraps a fetch and keeps at most 8 requests in flight per host. A waiting request takes the first free slot in arrival order. A slot frees when its request settles.
- `runScan` wraps both its feed fetch and its GitHub fetch.
- `prepareChecks` starts every prepare step at once. A prepare that throws still maps to a failure finding.
- `scanRepo` scores up to 8 packages at once with `mapLimit`, which keeps input order. Each package still runs its checks in order.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Raise each check's own cap | Two checks on one host would still add up with no shared cap | Rejected |
| Scan repos in parallel | A GitHub rate limit stops the scan for all repos, and partial reports list repos in order | Rejected |
| A cap flag | 8 matches the largest cap a check used alone, and no user has asked for a change | Rejected |

## Consequences

- A lockfile with many packages scans in less wall time.
- Each host sees at most 8 requests in flight from one scan.
