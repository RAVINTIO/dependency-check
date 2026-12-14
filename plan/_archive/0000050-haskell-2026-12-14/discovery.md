---
title: "Discovery - 0000050-haskell"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000050-haskell

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000049-r-2026-12-14` |
| Git pre-flight | `feat/0000050-haskell starts at origin/main (PR #37) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.31.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0026 (exit 4 for an unread lockfile), ADR-0043 (info finding for a lockfile with no archive hash).
- Baseline: clean-clone `npm test`, 1412 passed, 0 failed.
- Backlog: open entries 0000053 and 0000055 to 0000068. Decide each one.

### Haskell lockfiles

- Cabal writes `cabal.project.freeze` with `cabal freeze`. A `constraints:` field lists comma-separated items such as `any.aeson ==2.1.2.1`.
- An item can also be a flag setting, such as `aeson -ordered-keymap`, or `any.base installed` for a compiler boot package.
- `PostgREST/postgrest` commits a freeze file that holds only an `index-state` line.
- Stack writes `stack.yaml.lock`. Sample: `commercialhaskell/stack`, with 48 Hackage packages.
- Each `packages` item holds a `completed` map. A Hackage item reads `hackage: name-version@sha256:hash,size`. A git item holds `git`, `commit`, `name`, and `version`.
- The Hackage hash covers the cabal file revision, not the package archive.
- `stack.yaml.lock` lists extra-deps only. The snapshot packages sit in a Stackage snapshot that the file names by URL.
- Neither file marks a direct dependency.
- OSV names the ecosystem `Hackage`. `aeson` 2.0.0.0 gets HSEC-2023-0001.
- The purl reads `pkg:hackage/name@version`.
