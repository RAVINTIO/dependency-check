# ADR-0100: Backlog close and sibling check roadmap

**Status:** Accepted
**Date:** 2026-12-25
**Decided by:** agent

## Context

The human asked to close backlog 0000111 and to check the sibling packages of `stonebrook-amber` against the young redirect rule of ADR-0099.

## Options

1. Two rows: the check change first, then the sibling check.
2. One row for both.
3. The sibling check first.

## Decision

Option 1. The two items touch unrelated code. The check change is small and lands first, so the sibling row can use the shared marker if it runs parallel units.

## Consequences

- Rows 0000112 and 0000113 at orders 91 and 92.
- The sibling check reads live npm data and runs no package code.

## Revision

Row 0000112 sets the marker form to `RED: U1, U2 (shared baseline, {time})`. Only units with a `subagent` Done line in one plan batch may share it.
