---
title: "Security Report - 0000092-pypi-registry-identity"
summary: "Security review of the PyPI project client and identity rules."
---
# Security Report - 0000092-pypi-registry-identity

## Summary

Overall risk: low. No critical or high finding. The client sends only names that pass the PyPI name pattern, with no credentials.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | injection | scanner | A lockfile name reaches the PyPI URL in `src/scanner/lib/pypi-info.mjs:157` | `NAME` at `pypi-info.mjs:179` rejects any name outside `[A-Za-z0-9._-]`, and `encodeURIComponent` escapes the rest | mitigated |
| S-002 | low | data-exposure | scanner | A private Python name with no `resolved` URL goes to `pypi.org` | `--no-public-lookup` sends no such name (`registry-identity.mjs:407`) | mitigated |
| S-003 | low | config | scanner | A hostile PyPI body could be large | `readJson` stops at `MAX_PROJECT_BYTES`, 32,000,000 bytes (`pypi-info.mjs:134`), and a timeout of 30 s applies | mitigated |
| S-004 | informational | injection | scanner | Release keys come from the PyPI body | The rules read keys with `Object.hasOwn` and never assign them, so a `__proto__` key changes nothing | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-216: mitigated by the `--no-public-lookup` opt-out.
- R-217: mitigated by the PEP 440 key fallback.
- R-218: mitigated, as a failed read gives an `info` finding and each name reads once per run.
