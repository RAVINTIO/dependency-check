# ADR-0098: Mutation score bar for registry clients

**Status:** Accepted
**Date:** 2026-12-21
**Decided by:** agent

## Context

Backlog entries 0000102 and 0000110 name five modules that score below 90% with every mutator. Some survivors are equivalent mutants that no test can kill.

## Options

1. Kill every survivor, with source changes where needed.
2. Reach 90% per module with tests, and mark equivalent mutants with a reasoned disable comment.
3. Lower the bar to 85%.

## Decision

Option 2. Tests prove behaviour, and a disable comment records why a mutant is equivalent. Option 1 risks behaviour changes in a test row. Option 3 leaves real gaps.

## Consequences

- Each disable comment names the mutator and the reason.
- A survivor that needs a source change goes to the backlog.
