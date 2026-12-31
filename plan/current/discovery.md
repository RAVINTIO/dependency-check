---
title: "Discovery - 0000124-rubygems-content"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000124-rubygems-content

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/0000123-pypi-content-2026-12-31` beside code in `src/scanner/` |
| Git pre-flight | `claude/festive-pasteur-kpkwfl` (the host allows one push branch) holds batched row 0000123 on top of the batch 2 merge |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.95.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0103 (behaviour-based malware roadmap and batch 2), ADR-0070 (registry hashes), ADR-0106 (PyPI content signals), ADR-0021 (capability patterns).
- Baseline: clean-clone `npm test`, 2330 passed, 0 failed.
- Backlog: 0000127 open, left for a later row.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).
- CI lanes: `ci-lanes.mjs measure` reads "Move nothing" (saving 0.0 min). The repo needs no nightly workflow.

### Gaps

- The gem identity check compares hashes only. It never reads the files of a gem.
- A `.gem` file is a plain tar that holds `data.tar.gz`. Its entries have no top folder, and `walkTar` strips one.
- Sample m12 (`extconf.rb` pipes `curl` to `bash`) already hits `downloadsAndRuns`. No sample covers a `rubygems_plugin.rb` hook.
- The versions JSON lists each version with its `sha` and `created_at`.
