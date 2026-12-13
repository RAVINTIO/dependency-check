---
title: "ADR 0019: Maintenance health rules"
summary: "How the scanner weighs deprecation, archived and idle repos, maintainer count, and the OpenSSF Scorecard."
status: "proposed"
component: "scanner"
version: "0.8.0"
---
# ADR-0019 - Maintenance health rules

**Feature:** 0000007-maintenance-health
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-13T02:34:32Z

## Context

The north star asks whether each dependency is still looked after. It names activity, bus factor, deprecated or archived flags, and the OpenSSF Scorecard. A sample of 20 popular packages showed that most weak signals are common in healthy core packages. Every Scorecard in the sample was over 100 days old.

## Decision

- deps.dev serves the Scorecard. The scanner sends one call per GitHub repo per run.
- Each call goes through the feed fetch and carries no token.
- A deprecated version warns with 30 points. A repo whose Scorecard `Maintained` reason reads `project is archived` also warns with 30 points.
- An idle repo adds 5 points only when the newest release is over 730 days old.
- Exactly 1 npm maintainer adds 5 points. A Scorecard overall score below 3 adds 5 points.
- A Scorecard over 365 days old, an unknown repo, or a host other than GitHub adds nothing.
- A failed deps.dev lookup gives the version a 0-point `info` finding.
- After a 429, 5xx, network failure, or timeout, the client sends no more calls in that run.
- Reasons never quote the deprecation text, because the publisher controls it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Warn on every weak signal | Each sign shows on its own | 11 of 20 popular packages would warn | Noise hides real risk |
| Call the Scorecard API | First-party data | Another host, and deps.dev serves the same data | One host covers more rows |
| Read GitHub for activity | Fresh commit dates | Costs a token and several calls per repo | The release date and Scorecard suffice |
| Block an archived repo | Forces a move | Many archived packages still work | A warn asks for review |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Adds the deps.dev client and the `maintenance-health` check. The registry cache keeps a deprecation mark and the maintainer count. |

## Consequences

**Positive:**
- A deprecated version or an archived repo warns.
- Weak signals add weight to a version that other checks already flag.

**Negative:**
- Each GitHub repo costs one deps.dev call per scan.

**Risks:**
- A stale Scorecard can miss a repo that went idle (R-054).

**Change during the build:**
- The idle rule started at 10 points. A live scan of 121 versions put 17 finished micro-packages at exactly 20, so they warned.
- The agent cut idle to 5 points. The 3 weak signs sum to 15 and never warn alone, as the design intended.
- The agent made a date after the scan time, or a negative Scorecard, count as invalid.

## Related ADRs

- ADR-0011 - run-wide feed failure
- ADR-0015 - registry identity shares its registry client
