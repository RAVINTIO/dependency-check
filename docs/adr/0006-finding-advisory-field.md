---
title: "ADR 0006: An optional advisory object on findings"
summary: "Findings gain an optional advisory object with id, aliases, severity, fix version, and URL. The change is additive, so the report keeps schemaVersion 1."
status: "accepted"
component: "scanner"
version: "0.1.0"
---
# ADR-0006 - An optional advisory object on findings

**Feature:** 0000002-known-vulnerabilities
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-12T02:54:33Z

## Context

The owner needs the advisory id, its aliases, and the fix version to act on a finding. The reason text holds them for a human, but a tool that reads the JSON needs fields. CLAUDE.md hard limit 3 lets the agent decide an additive schema change with an ADR.

## Decision

- A finding may hold `advisory: { id, aliases, severity, fixedIn, url }`.
- The field is optional. Findings from other checks leave it out.
- `schemaVersion` stays 1, because an older reader ignores the new field.
- The migration proposal is `src/scanner/docs/migrations/proposed-finding-advisory.md`.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Reason text only | No schema change | Tools must parse prose | Not auditable by machine |
| A top-level advisories list per repo | No change to findings | Splits one decision across two places | Harder to trace a decision |
| Raise `schemaVersion` to 2 | Signals the change | No field breaks | An additive change needs no new version |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | The data contract gains the optional field |

## Consequences

**Positive:**
- A tool can group findings by advisory id or fix version.

**Negative:**
- Readers must allow a missing `advisory` field.

**Risks:**
- A later row may need more advisory fields. It extends this object the same way.

## Related ADRs

- ADR-0003 - extends
