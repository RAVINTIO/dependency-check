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

Bug hunt round 3 found that `decide` trusts finding points. A point value outside 0 to 100, or one that is not a number, gives a score outside that range. A check that throws ends the whole scan.

The integrity rule warns on every entry from a source that npm never hashes, such as a git or bundled entry. OSV serves withdrawn records with HTTP 200, and the check scores them in full. `lowestFix` ignores `introduced`, so it can name a fix that leaves the version vulnerable.

## Decision

- Each finding counts its points clamped to 0 to 100 and then floored. A value that is not a finite number counts as 0.
- The score is the sum of the counted points, capped at 100.
- If a check throws, the package gets one `warn` finding worth 20 points that names the check. The scan goes on.
- A check result that is not an array of findings gets the same `warn`.
- A finding from the known-vulnerability check is worth at most 100 points.
- Git, `file:`, `link:`, and bundled entries get an `info` integrity finding worth 0 points. Every other entry needs an SRI hash string.
- If the lowest-depth copy of a merged package has no hash, the merged entry takes the hash and `resolved` value of the other copy.
- An OSV record with a `withdrawn` timestamp drops out, as a 404 record does.
- `lowestFix` sorts each range's events by version before the walk.
- `lowestFix` takes the highest fix among the ranges that hold the installed version. If one of those ranges has no fix above the installed version, the advisory has no fix.
- If no range holds the installed version, `lowestFix` keeps the lowest fix above it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Reject a finding with bad points | Exposes a faulty plug-in | One faulty plug-in ends the scan | The scan must finish |
| Block on a failed check | Errs to safety | One flaky check blocks every package | A warn draws a human without a false block |
| Warn on every missing hash | Matches the current rule | Always warns on sources that never carry a hash | A warn the owner can't clear trains them to ignore warns |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Fixes to the scorer, the lockfile merge, and the known-vulnerability check. Entries that npm never hashes no longer get an integrity `warn`. |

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
