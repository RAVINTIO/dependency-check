---
title: "Scope - go-swift-reputation"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.61.0"
---
# Scope - go-swift-reputation

**Feature:** 0000081-go-swift-reputation
**Version:** 0.61.0

## In Scope
- A no-stars reputation rule.
- Go stats from deps.dev, with repo stars and forks for modules on `github.com`.
- Swift stats from the GitHub repos API.

## Out of Scope
- Go modules outside `github.com`, as no allowed source serves their stars.
- Go and Swift downloads and dependents, as no allowed host serves them.
- An availability target for a local CLI.

## Deferred
- None.
