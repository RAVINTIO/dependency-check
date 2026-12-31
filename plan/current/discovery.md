---
title: "Discovery - 0000122-exfiltration"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000122-exfiltration

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/0000121-obfuscated-install-2026-12-31` beside code in `src/scanner/` |
| Git pre-flight | `claude/festive-pasteur-kpkwfl` (the host allows one push branch) holds batched row 0000121 on top of the batch 1 merge |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.93.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0103 (behaviour-based malware roadmap and batch 2), ADR-0104 (obfuscated install block), ADR-0021 (capability patterns).
- Baseline: clean-clone `npm test`, 2309 passed, 0 failed.
- Backlog: 0000127 open, left for a later row.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).
- CI lanes: `ci-lanes.mjs measure` reads "Move nothing" (saving 0.0 min). The repo needs no nightly workflow.

### Gaps

- No rule reads code that sends secrets to the network. Corpus samples m07 (`process.env` POST), m08 (`whoami` output POST), and m09 (env data in a DNS name) carry the `exfiltration` label and no scored rule.
- The hidden install list from row 0000121 already finds the files that install scripts run.
- A benign file can pass `env: process.env` to a child process and also call `fetch`. The rule must not count that.
