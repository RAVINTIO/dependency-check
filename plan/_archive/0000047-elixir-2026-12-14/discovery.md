---
title: "Discovery - 0000047-elixir"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000047-elixir

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000046-github-actions-2026-12-14` |
| Git pre-flight | `feat/0000047-elixir starts at origin/main (PR #34) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.28.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0026 (exit 4 for an unread lockfile), ADR-0038 (no direct flag from code manifests).
- Baseline: clean-clone `npm test`, 1394 passed, 0 failed.
- Backlog: open entries 0000053 and 0000055 to 0000065. Decide each one.

### Mix lockfiles

- Sample: `mix.lock` from `hexpm/hexpm`, with 159 entries.
- The file is an Elixir map literal. Mix writes one entry per line, keyed by the dependency name.
- A Hex entry reads `{:hex, :name, "version", "inner hash", [managers], [deps], "repo", "outer hash"}`. Older files end after the repo.
- The key can differ from the Hex package name. The tuple holds the package name.
- A git entry reads `{:git, "url", "commit", [opts]}`.
- The outer hash is the SHA-256 of the package tarball.
- The file marks no direct dependency. `mix.exs` is Elixir code.
- OSV names the ecosystem `Hex`. `plug` 1.3.0 gets advisories such as GHSA-2q6v-32mr-8p8x.
- The purl reads `pkg:hex/name@version`.
