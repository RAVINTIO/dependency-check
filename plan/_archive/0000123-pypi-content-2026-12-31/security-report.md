---
title: "Security Report - 0000123-pypi-content"
summary: "Security review of the PyPI content signals."
---
# Security Report - 0000123-pypi-content

## Summary

Overall risk: low. The reader verifies each file against its PyPI `sha256`, keeps it in memory, and runs no Python.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | denial of service | `src/scanner/lib/pypi-archive.mjs` `readZip` | A crafted zip could claim a small size and inflate to a large one | `inflateRawSync` caps each entry at its declared size, and the declared sizes share a 256 MB cap | mitigated |
| S-002 | low | injection | `src/scanner/lib/pypi-archive.mjs` | Project JSON names the file URL | Only `https://files.pythonhosted.org` URLs, and the bytes must match the `sha256` | mitigated |
| S-003 | low | path traversal | `src/scanner/lib/pypi-archive.mjs` | Archive entry names such as `../setup.py` | Entries stay in memory, and only top-level names count | mitigated |
| S-004 | low | accuracy | `src/scanner/lib/content-signals.mjs` | The live false-block rate is not yet measured | Row 0000126 re-measures live packages | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-260: open. Row 0000126 measures it live.
- R-261: mitigated by S-001.
- R-262: mitigated. The gate reads at most 2 files per young version, cached by `sha256`.
