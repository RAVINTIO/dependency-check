---
title: "Security Report - 0000125-campaign-fingerprints"
summary: "Security review of the campaign shape block."
---
# Security Report - 0000125-campaign-fingerprints

## Summary

Overall risk: low. The shape reads tokens of files already in memory. It runs no code, and the seed list holds hashes only.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | denial of service | `src/scanner/lib/campaigns.mjs` | A crafted file could make tokenizing slow | `MAX_TOKENS` and `MAX_SCANNED_FILE_BYTES` cap the work | mitigated |
| S-002 | low | accuracy | `src/scanner/lib/campaigns.json` | A benign young file could share a seeded shape | Seeds come only from files that hit the redirect rule, with 30 tokens or more. 20 popular packages gave 0 matches | mitigated |
| S-003 | low | path traversal | `src/scanner/tools/campaign-shape.mjs` | The tool reads any path it gets | A maintainer runs it by hand on chosen files. It only prints hashes | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-265: mitigated by S-002.
- R-266: open. The run cache reads each tarball once, and young packages are a small share of a lockfile.
