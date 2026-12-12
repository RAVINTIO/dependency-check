---
title: "ADR 0012: Score and advisory rules from bug hunt round 3"
summary: "Bug hunt round 3 rules for point ranges, failed checks, integrity sources, withdrawn records, and the fix range."
status: "proposed"
component: "scanner"
version: "0.3.3"
---
# ADR-0012 - Score and advisory rules from bug hunt round 3

**Feature:** 0000026-bug-hunt-round-3
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-12T10:13:40Z

## Context

Bug hunt round 3 found that `decide` trusts finding points. Negative, NaN, or string points give scores outside 0 to 100. A check that throws ends the whole scan.

The integrity rule warns on every git, `file:`, and bundled entry, because npm never writes a hash for them. OSV serves withdrawn records with HTTP 200, and the check scores them in full. `lowestFix` ignores `introduced`, so it can name a fix that leaves the version vulnerable.

## Decision

- `decide` clamps each finding's points to 0 to 100, floors them, and counts a non-number as 0. The score is the integer sum, capped at 100.
- `runCheck` turns a result that holds a non-finding into one `warn` worth 20 points.
- `lowestFix` sorts each range's events by version before the walk.
- A merged package keeps the hash of any copy when the lowest-depth copy has none.
- A finding from the known-vulnerability check is worth at most 100 points.
- A check that throws, or returns a non-array, gives a `warn` finding worth 20 points that names the check. The scan goes on.
- Git, `file:`, `link:`, and bundled entries get an `info` integrity finding worth 0 points. Other entries need an SRI hash string.
- A record with a `withdrawn` field drops out, as a 404 record does.
- `lowestFix` takes the highest fix among the ranges that hold the installed version. With no such range, it keeps the lowest fix above the installed version.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Reject a finding with bad points | Exposes a faulty plug-in | One faulty plug-in ends the scan | The scan must finish |
| Block on a failed check | Errs to safety | One flaky check blocks every package | A warn draws a human without a false block |
| Warn on every missing hash | Matches the current rule | Always warns on sources that never carry a hash | A warn the owner can't clear trains them to ignore warns |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Score, scan, and advisory check fixes. Git and `file:` entries move from `warn` to `allow`. |

## Consequences

**Positive:**
- Every score fits the data contract. A broken check no longer ends the scan.

**Negative:**
- A higher fix from the range rule marks more upgrades as breaking.

**Risks:**
- A check failure finding can hide a real crash in a long report (R-021).

## Related ADRs

- ADR-0004 - enforces the point range and adds check isolation
- ADR-0005 - drops withdrawn records and refines the fix version rule
