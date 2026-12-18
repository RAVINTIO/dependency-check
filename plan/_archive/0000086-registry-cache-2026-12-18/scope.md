---
title: "Scope - registry-cache"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.66.0"
---
# Scope - registry-cache

**Feature:** 0000086-registry-cache
**Version:** 0.66.0

## In Scope
- A one-hour disk cache for tokenless GET reads that answer 200.
- The `--no-cache` and `--cache-dir` flags.

## Out of Scope
- POST reads, reads with the GitHub token, and non-200 answers.
- An availability target for a local CLI.

## Deferred
- A TTL flag.
