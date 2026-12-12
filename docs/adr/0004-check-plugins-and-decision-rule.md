---
title: "ADR 0004: Check plug-ins and the decision rule"
summary: "Each check is a plug-in that returns findings with severity and points. A block finding forces block. Otherwise the capped score against the warn threshold decides warn or allow."
status: "accepted"
component: "scanner"
version: "0.1.0"
---
# ADR-0004 - Check plug-ins and the decision rule

**Feature:** 0000001-scan-skeleton
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-12T02:26:10Z

## Context

Roadmap rows 2 to 12 each add checks. The north star asks for a risk score and an allow, warn, or block decision per version, with the reason for each.

## Decision

- A check is `{ id, run(pkg, context) }`. `run` may be async and returns a list of findings.
- A finding holds `checkId`, `severity` (`info`, `warn`, `block`), `points` (0 to 100), and `reason`.
- The score is the sum of points, capped at 100.
- Any `block` finding decides `block`. Otherwise a score at or above the warn threshold decides `warn`. Otherwise the decision is `allow`.
- The default warn threshold is 20. The `--warn-threshold` flag overrides it.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Score only, with a block threshold | One number decides | A known-malicious package could fall under the threshold | Hard failures must always block |
| Weighted average per area | Balances the seven areas | Hides one severe signal among good ones | Weakens auditability |
| Boolean rules only | Each decision traces to one rule | No risk score | The north star asks for a score |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Every check uses this interface |

## Consequences

**Positive:**
- Each later row adds a check without touching the engine.

**Negative:**
- Point values need tuning as checks arrive.

**Risks:**
- Many small warnings can add up to `warn` on a safe package. The report lists each finding, so the owner sees why.

## Related ADRs

- ADR-0001 - depends-on
