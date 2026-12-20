# ADR-0093: Shared registry GET and promise cache

**Status:** Accepted
**Date:** 2026-12-20
**Decided by:** agent

## Context

Goal item 1 asks for engineering excellence. The duplication audit found nine registry clients with the same GET, timeout, 404, and status block. Nine also kept the same promise cache. `registry-data.mjs` held a private copy of both.

## Options

1. Leave each copy, and fix them one at a time.
2. Move the GET and cache into `http-get.mjs`, and keep each client's own result mapping.
3. Build one generic registry client class.

## Decision

Option 2. `getBody` sets the timeout, the byte cap, and the body release in one place. It gives the `GONE` symbol on a 404, so a JSON body of `null` never reads as missing. Each client keeps its own mapping to `NOT_FOUND` or `null`, so its results stay the same. Option 3 would hide the real differences between registries.

## Consequences

- A change to the timeout or body release lands in one module.
- Tarball, GitHub, and deps.dev advisory reads keep their own code, as their bodies differ.
