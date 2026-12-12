---
title: "ADR 0009: Five bug hunt rounds before the remaining check areas"
summary: "The human set a bug hunt as the current priority with a fixed round count. The agent sets 5 rounds, each a full P0 to P4 feature."
status: "proposed"
component: "scanner"
version: "0.3.0"
---
# ADR-0009 - Five bug hunt rounds before the remaining check areas

**Feature:** 0000024-bug-hunt-round-1
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-12T09:29:38Z

## Context

After feature 0000003 merged, the human set a new priority: test everything and explore edge cases for bugs, and loop until it's perfect. The human chose a fixed round count as the stop rule and asked to run the planned check-area rows after the hunt. The human named no number.

## Decision

- The bug hunt runs 5 rounds, as roadmap rows 0000024 to 0000028.
- Each round is a full P0 to P4 feature with its own PR.
- Each round sends fresh reviewers over every module, with a new focus each round:
  - parsers and input shapes
  - network clients and failure paths
  - scoring and decision rules
  - reports and the CLI
  - a final whole-system pass
- A reviewer must confirm each bug with a probe or a failing test. Each confirmed bug gets a failing test, then a fix.
- A round that finds no bug still ships its new edge-case tests.
- After round 5, rows 0000004 to 0000012 run in order.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| 3 rounds | Shorter | Too few to give each focus its own round | 4 concerns and a final pass need 5 rounds |
| 10 rounds | Deeper | Later rounds find fewer bugs once each focus has had a pass | More cost for few new bugs |
| One round for each module | Even coverage | Misses bugs between modules | A focus by concern crosses modules |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Fixes and new tests only. No new check area. |

## Consequences

**Positive:**
- Each concern gets one dedicated pass, and the suite gains edge-case tests.

**Negative:**
- The remaining check areas start later.

**Risks:**
- A fix may change a decision rule. A fix that changes an ADR policy gets its own ADR.

## Related ADRs

- ADR-0001 - amends the roadmap split
