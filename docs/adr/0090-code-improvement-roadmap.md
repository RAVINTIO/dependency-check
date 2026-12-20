# ADR-0090: Code improvement roadmap

**Status:** Accepted
**Date:** 2026-12-20
**Decided by:** agent

## Context

The human set a code improvement goal and then asked for mutation testing. Six read-only audit subagents reviewed the scanner. They covered outbound requests, parsers, duplication, CI, test quality, and ReDoS. No audit found a critical or high issue.

## Options

1. One large feature for all findings.
2. One feature per theme, with security first and mutation testing before new tests.
3. One feature per finding.

## Decision

Option 2. Security fixes ship first. The mutation runner ships next, so each new test in later rows must kill real mutants. Refactors follow once the tests prove behaviour. CI hardening closes the goal.

## Consequences

- Six rows, 0000096 to 0000101.
- The mutation runner adds no runtime dependency.
