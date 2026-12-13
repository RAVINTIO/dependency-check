---
title: "ADR 0034: PHP adapter"
summary: "How the scanner reads composer.lock and sets direct and dev flags."
status: "accepted"
component: "scanner"
version: "0.22.0"
---
# ADR-0034 - PHP adapter

**Feature:** 0000040-php
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-13T23:53:22Z

## Context

PHP repos hold `composer.lock`, a JSON file. It splits packages into `packages` and `packages-dev`. It marks no direct package, and its `dist.shasum` holds an SHA-1 digest or nothing.

## Decision

- A Packagist adapter with id `composer` reads `composer.lock` with `JSON.parse`.
- `packages-dev` entries read dev. The `composer.json` companion names the direct packages.
- Each record keeps a null integrity, as Composer records no SHA-256 or stronger digest.
- The fix check reads a version without its leading `v`.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Count the SHA-1 `dist.shasum` as a hash | Every sample leaves it empty, and SHA-1 is weak | Rejected |
| Read direct flags from the `require` graph roots | No companion read, but a root can be transitive too | Rejected |

## Consequences

- PHP repos get OSV, hash, and SBOM results.
- Every registry package warns for a missing hash.
