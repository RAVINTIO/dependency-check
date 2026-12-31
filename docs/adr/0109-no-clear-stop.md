# ADR-0109: No stop for a context clear

**Status:** Accepted
**Date:** 2026-12-31
**Decided by:** human

## Context

The north-star loop ended the turn before a re-measure row with a question that asked the human to run `/clear`. On 2026-12-31 the human said the agent must not wait for a clear and must move on.

## Options

1. Keep the stop before a re-measure row.
2. Drop the stop. The agent commits every artifact and goes on in the same turn.

## Decision

Option 2. The `ravintio-north-star` skill never asks the human to run `/clear`.

## Consequences

- A re-measure row starts in the same turn as the row before it.
- The human may still run `/clear` at any time. The loop resumes from the roadmap and the build log.
