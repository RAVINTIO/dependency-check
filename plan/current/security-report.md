---
title: "Security Report - 0000121-obfuscated-install"
summary: "Security review of the obfuscated install block."
---
# Security Report - 0000121-obfuscated-install

## Summary

Overall risk: low. The rule folds tokens and never runs package code. Decoded text stays as text.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | denial of service | `src/scanner/lib/capabilities.mjs` `hidesPayload` | Many run calls on one large name could decode the same text thousands of times | Decode each string once, and at most 50 per file | mitigated |
| S-002 | low | injection | `src/scanner/lib/tarball.mjs` `hiddenInstallFiles` | Publisher script text feeds 2 regexes and `JSON.parse` | The regexes run in linear time. A parse error gives an empty list. No script runs | mitigated |
| S-003 | low | path traversal | `src/scanner/lib/tarball.mjs` `hiddenInstallFiles` | A script names a path such as `../x.js` | The lookup reads only the in-memory tar entries and never the disk | mitigated |
| S-004 | low | accuracy | `src/scanner/lib/checks/registry-identity.mjs` | The live false-block rate is not yet measured | Row 0000126 re-measures live packages | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-256: open. The decoded text must load `child_process` or a network module. Row 0000126 measures it live.
- R-257: mitigated by S-001, the folder caps, and decode depth 3.
