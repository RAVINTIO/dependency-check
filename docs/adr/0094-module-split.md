# ADR-0094: Split scan and registry data into focused modules

**Status:** Accepted
**Date:** 2026-12-20
**Decided by:** agent

## Context

Goal item 1 asks that each module keep one responsibility. `scan.mjs` held lockfile reads, sources, the allowlist, check wiring, and the scan loop in 795 lines. `registry-data.mjs` held one client per ecosystem in 648 lines.

## Options

1. Leave both files as they are.
2. Move each concern into its own module, and keep the old files as re-export points.
3. Move each concern and update every importer to the new paths.

## Decision

Option 2. Code moves to `lib/scan/` and `lib/registry-data/` with no logic change. The old files keep every export name, so no importer or test changes. Option 3 touches many files for no behaviour gain.

## Consequences

- No new module passes 300 lines.
- `known-vulnerability`, `registry-identity`, `ecosystems`, and `python-lock` stay large. A later goal can weigh them.
