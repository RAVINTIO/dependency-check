---
title: "ADR 0079: Hardening goal roadmap split"
summary: "How the agent split the hardening, output, and speed goal into roadmap rows."
status: "accepted"
component: "scanner"
version: "0.63.0"
---
# ADR-0079 - Hardening goal roadmap split

**Feature:** none (roadmap)
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-18T02:19:44Z

## Context

The human chose four goals at once: live verification, output formats, caching and parallel reads, and a hardening review. Live Swift checks need `api.github.com`, which the session network blocks.

## Decision

- Output formats come first, because they need no new host. SARIF and CycloneDX VEX ship as separate rows.
- The disk cache ships before parallel reads, so parallel reads build on cached clients.
- Live verification follows the speed rows. Recorded fixtures then cover the faster code paths.
- The hardening review comes last, so it audits the final check set.
- A row whose source stays blocked closes with a recorded reason.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Goal order as the human listed it | The live row would block first on a host change | Rejected |
| One row for both output formats | SARIF and VEX have separate schemas and consumers | Rejected |
| One row for cache and parallel reads | Each changes the client layer in a different way | Rejected |
