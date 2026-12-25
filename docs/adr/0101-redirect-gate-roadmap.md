# ADR-0101: Wider redirect gate roadmap

**Status:** Accepted
**Date:** 2026-12-25
**Decided by:** agent

## Context

The human chose backlog 0000114 as the next goal. The young redirect block stops 7 days after a version ships. 36 of 44 malicious siblings sat past that gate.

## Options

1. One row: measure the wider gate live, then change the rule if the rate is low.
2. Two rows: a study row, then a rule row.

## Decision

Option 1. The study decides the change, and both touch the same check and docs.

## Consequences

- Row 0000115 at order 93.
- If the study shows false positives, the row records them and keeps the old gate.
