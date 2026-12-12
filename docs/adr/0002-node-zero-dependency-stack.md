---
title: "ADR 0002: Node.js 22 with zero runtime dependencies"
summary: "The scanner runs on Node.js 22 as plain ESM JavaScript with node:test and no runtime dependencies, so the tool adds no supply-chain risk of its own."
status: "accepted"
component: "scanner"
version: "0.1.0"
---
# ADR-0002 - Node.js 22 with zero runtime dependencies

**Feature:** 0000001-scan-skeleton
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-12T02:26:10Z

## Context

The scanner judges whether npm packages are safe. Each package it installs itself widens the attack surface that it exists to shrink. The first ecosystem is npm, and the pack scripts already run on Node.js.

## Decision

- Node.js 22, ESM JavaScript with JSDoc types.
- `node:test` and `node:assert` for tests. Built-in `fetch` for HTTP.
- No runtime dependencies and no dev dependencies.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| TypeScript with Vitest | Static types, richer test runner | Adds a compiler and a dev dependency tree | Extra supply-chain surface for a safety tool |
| Go | One static binary, fast | Second toolchain beside the Node pack scripts | npm data and tarballs are native to Node |
| Python | Rich data libraries | Needs packages for HTTP and semver | Same dependency concern |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Sets its language, runtime, and test runner |

## Consequences

**Positive:**
- The scanner has no third-party code to vet.

**Negative:**
- Helpers such as semver comparison need in-house code.

**Risks:**
- In-house parsers may miss edge cases that a mature library handles. Fixture tests cover each format the scanner reads.
