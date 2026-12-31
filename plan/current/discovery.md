---
title: "Discovery - 0000123-pypi-content"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000123-pypi-content

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/0000122-exfiltration-2026-12-31` beside code in `src/scanner/` |
| Git pre-flight | `claude/festive-pasteur-kpkwfl` (the host allows one push branch) starts at the batch 2 merge on `origin/main` with its records |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.94.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0103 (behaviour-based malware roadmap and batch 2), ADR-0087 (PyPI identity), ADR-0104 (obfuscated install block), ADR-0105 (exfiltration), ADR-0021 (capability patterns).
- Baseline: clean-clone `npm test`, 2317 passed, 0 failed.
- Backlog: 0000127 open, left for a later row.
- Repo instructions: none (`ravintio-overrides/instructions/` absent).
- CI lanes: `ci-lanes.mjs measure` reads "Move nothing" (saving 0.0 min). The repo needs no nightly workflow.

### Gaps

- The PyPI identity check reads release dates only. It never reads the files of a release.
- Sample m10 (`setup.py` pipes `curl` to `sh`) carries the `install-download` label, and sample m11 (`.pth` runs base64 code) carries `obfuscated-install`. No rule reads Python.
- The npm tarball reader walks tar files but reads no zip, and a wheel is a zip.
- The project JSON lists each file with its URL, `packagetype`, and `sha256` digest.
