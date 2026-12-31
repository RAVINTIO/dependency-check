---
title: "Discovery - 0000121-obfuscated-install"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000121-obfuscated-install

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/0000120-runtime-redirect-2026-12-31` beside code in `src/scanner/` |
| Git pre-flight | `claude/festive-pasteur-kpkwfl` (the host allows one push branch) starts at the batch 1 merge on `origin/main` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.92.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0103 (behaviour-based malware roadmap and batch 2), ADR-0099 (young redirect block), ADR-0021 (capability patterns).
- Baseline: clean-clone `npm test`, 2297 passed, 0 failed.
- Backlog: none open.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).
- CI lanes: `ci-lanes.mjs measure` reads "Move nothing" (saving 0.0 min). The repo needs no nightly workflow.

### Gaps

- No rule reads what an install script decodes and runs. Corpus samples m05 (base64 `eval`) and m06 (char code `new Function`) carry the `obfuscated-install` label and no scored rule.
- The registry cache keeps a digest of the install scripts only, so the script text must come from `package.json` in the tarball.
- Sample m11 is a Python `.pth` file with the same label. Row 0000123 owns Python content.
