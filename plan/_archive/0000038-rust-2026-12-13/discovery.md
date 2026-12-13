---
title: "Discovery - 0000038-rust"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000038-rust

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000037-go-2026-12-13` |
| Git pre-flight | `feat/0000038-rust starts at origin/main (PR #25) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.19.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0026 (exit 4 for an unread lockfile), ADR-0031 (Go adapter).
- Baseline: clean-clone `npm test`, 1339 passed, 0 failed.
- Backlog: open entries 0000053, 0000055, 0000056. Decide each one.

### Cargo lockfiles

- Sample: `Cargo.lock` and `Cargo.toml` from `BurntSushi/ripgrep`, and `Cargo.toml` from `tokio-rs/tokio`.
- `Cargo.lock` is TOML. Version 4 holds 64 `[[package]]` tables. 54 name the crates.io registry as `source`.
- A package with no `source` is a workspace member. Its `dependencies` list names the crates it uses.
- A dependency entry reads `name`, or `name version` when two versions share a name, or `name version (source)`.
- `checksum` holds a SHA-256 hex digest of the crate archive. Version 1 files hold checksums in `[metadata]` instead.
- `Cargo.lock` does not mark dev or build dependencies.
- OSV names the ecosystem `crates.io`. The purl type is `cargo`.
