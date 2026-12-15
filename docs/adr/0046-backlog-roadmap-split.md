---
title: "ADR 0046: Backlog roadmap split"
summary: "The backlog goal splits into one feature per open entry, with the high-priority gaps first."
status: "accepted"
component: "scanner"
version: "0.33.0"
---
# ADR-0046 - Backlog roadmap split

**Feature:** roadmap
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T03:16:43Z

## Context

The human set the goal to clear the backlog. Seventeen entries are open. Two carry high priority. Twelve add registry checks or hashes to one ecosystem each.

## Decision

- Each open entry becomes one roadmap row, with the backlog id as its feature id.
- The high-priority gaps run first: the sbt resolver, then the Stackage snapshot read.
- The npm and coverage gaps follow, then the Maven GitHub mode, then the registry checks in the earlier ecosystem order.
- An entry that proves impossible in this environment closes with a recorded reason and a dropped row.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| One row for all registry checks | Fewer PRs, but one large change across 10 clients | Rejected: one slice per ecosystem keeps each PR reviewable |
| Order by backlog id | Simple, but delays the high-priority gaps | Rejected |

## Consequences

- The roadmap holds 17 planned rows, orders 39 to 55.
- Each row closes its backlog entry when it ships.
