---
title: "Discovery - 0000126-malware-remeasure"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000126-malware-remeasure

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/0000125-campaign-fingerprints-2026-12-31` beside code in `src/scanner/` |
| Git pre-flight | `claude/festive-pasteur-kpkwfl` (the host allows one push branch) holds batch 4 work: 0000125 archived, not yet merged (ADR-0103) |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.97.0`. Next minor `0.98.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0099 (young redirect block), ADR-0103 (malware roadmap), ADR-0104 to ADR-0108 (malware rules), ADR-0109 (no clear stop).
- Baseline: clean-clone `npm test`, 2352 passed, 0 failed.
- Benchmark: `npm run benchmark` gives precision 1 and recall 1 for all 5 rules over the corpus.
- Backlog: 0000127 (mutate temp cleanup) serves no malware row. Left.
- Repo instructions: none.

### Gaps

- Each rule shipped with its own live study. No study runs every rule over one sample.
- The study scripts in `src/scanner/test/fixtures/corpus/` copy rule regexes. None calls `summariseTar`, `summarisePypiFile`, and `summariseGem` together.
- The live hosts answer: npm search, PyPI RSS, and RubyGems activity all return 200.
