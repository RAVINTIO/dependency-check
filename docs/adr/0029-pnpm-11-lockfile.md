---
title: "ADR 0029: pnpm 11 lockfiles"
summary: "How the pnpm parser reads lockfileVersion 13.x by mapping its projects, catalogs, and packages onto the 9.x rules."
status: "accepted"
component: "scanner"
version: "0.17.0"
---
# ADR-0029 - pnpm 11 lockfiles

**Feature:** 0000054-pnpm-11-lockfile
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-13T23:10:32Z

## Context

pnpm 11 writes `lockfileVersion` 13.0. It holds `projects` in place of `importers`, and no `snapshots`. Project values often point at a catalog in `settings`. ADR-0028 left this version unread.

## Decision

- A 13.x document maps onto the 9.x shape, and the 9.x rules then set records and flags.
- A catalog reference reads its version from the named catalog, or from `default`.
- An `npm:` alias leads to the real package.
- A `workspace:`, `link:`, or `runtime:` value, or a catalog miss, adds no root and no record.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| A separate 13.x parser | Clear, but repeats the reach and flag rules | Rejected |
| Fail the parse on a catalog miss | Strict, but hides every package from the checks | Rejected |
| Give the Node.js `runtime:` binary a record | Visible, but OSV holds no npm advisories for it | Rejected |

## Consequences

- pnpm 11 repos get every npm check, and no longer exit 4.
- A later field move in pnpm 11 still fails closed through the version check.
