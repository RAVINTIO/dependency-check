# ADR-0096: Stryker parity roadmap

**Status:** Accepted
**Date:** 2026-12-21
**Decided by:** agent

## Context

The human kept the zero-dependency runner from ADR-0092 and asked for the flexibility of StrykerJS. The runner has six token swaps, no test selection, and text or JSON output only.

## Options

1. One feature for all of Stryker's features.
2. Three features: mutators, then speed, then reports and control.
3. Write a full JavaScript parser first, then build every mutator on its syntax tree.

## Decision

Option 2. Mutators come first because they change what the score means. Coverage test selection follows, since more mutators make runs slower. Reports and control close the goal. Option 3 adds a large parser with its own defects. Token and bracket matching cover each Stryker family the scanner code uses.

## Consequences

- Three rows, 0000103 to 0000105.
- The human then approved strict JSDoc type checking as row 0000106. `tsc` runs through `npx` in CI only, so `package.json` keeps no dependency.
- The runner stays under `src/scanner/tools/` and adds no dependency (ADR-0002).
- Mutator names follow Stryker's names, so the reports read the same.
- The human added rows 0000107 to 0000109. They cover the Dependabot bumps with CODEOWNERS, backlog 0000102, and backlog 0000095.
- Row 0000108 follows 0000105, so the clients get scored once against the full mutator set.
