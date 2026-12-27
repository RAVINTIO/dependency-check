# ADR-0102: Literal redirect URL roadmap

**Status:** Accepted
**Date:** 2026-12-27
**Decided by:** agent

## Context

The human chose backlog 0000116 as the next goal. `redirectsPage` needs a navigation call and any outside URL in one file. A bundled app can hold both with no link between them.

## Options

1. One row: tie the URL to the call, measure live, then weigh `exports`.
2. Two rows: the URL tie first, then `exports` in its own row.

## Decision

Option 1. The `exports` change widens what the check reads, and the URL tie bounds its false-positive cost. One live study measures both.

## Consequences

- Row 0000117 at order 94.
- If the `exports` change adds benign blocks, the row keeps `main` alone and records why.
