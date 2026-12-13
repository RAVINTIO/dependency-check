---
title: "Discovery - 0000039-ruby"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000039-ruby

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000038-rust-2026-12-13` |
| Git pre-flight | `feat/0000039-ruby starts at origin/main (PR #26) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.20.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0026 (exit 4 for an unread lockfile), ADR-0032 (Rust adapter).
- Baseline: clean-clone `npm test`, 1345 passed, 0 failed.
- Backlog: open entries 0000053, 0000055, 0000056, 0000057. Decide each one.

### Bundler lockfiles

- Samples: `Gemfile.lock` from `rails/rails` and `discourse/discourse`.
- Sections start at column 0: `GIT`, `PATH`, `GEM`, `PLATFORMS`, `DEPENDENCIES`, `CHECKSUMS`, and `BUNDLED WITH`.
- Under `specs:`, a 4-space line names a gem as `name (version)` or `name (version-platform)`. A 6-space line names one of its dependencies.
- rails lists `nokogiri` 1.19.6 five times, once per platform.
- `DEPENDENCIES` names the Gemfile entries. A `!` marks a gem from a `GIT` or `PATH` section.
- A `GIT` section holds `remote` and `revision`. A `PATH` section holds the repo's own gems.
- `CHECKSUMS` holds `sha256=` hex digests per gem and platform, from Bundler 2.5 on.
- OSV names the ecosystem `RubyGems`. The purl type is `gem`.
