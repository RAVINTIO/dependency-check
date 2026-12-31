---
title: "Security Report - 0000124-rubygems-content"
summary: "Security review of the RubyGems content signals."
---
# Security Report - 0000124-rubygems-content

## Summary

Overall risk: low. The reader verifies each `.gem` against its RubyGems `sha256`, keeps it in memory, and runs no Ruby.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | denial of service | `src/scanner/lib/gem-archive.mjs` | A crafted `data.tar.gz` could inflate past memory | `gunzip` caps the output at 256 MB | mitigated |
| S-002 | low | injection | `src/scanner/lib/gem-archive.mjs` | A gem name or version shapes the request path | Both must match `GEM_NAME`, and both pass through `encodeURIComponent` | mitigated |
| S-003 | low | accuracy | `src/scanner/lib/content-signals.mjs` | The live false-block rate is not yet measured | Row 0000126 re-measures live packages | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-263: open. Row 0000126 measures it live. The `nokogiri` extension script gave no hit.
- R-264: mitigated by S-001.
