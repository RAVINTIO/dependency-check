---
title: "Security Report - 0000105-mutation-reports-config"
summary: "Security review of the config loader, the reporters, and disable comments."
---
# Security Report - 0000105-mutation-reports-config

## Summary

Overall risk: low. A review subagent found one medium finding, and the agent fixed it before ship.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | medium | file-write | scanner tools | A glob could pick a module behind a symlink, so mutants wrote to a file outside the temp tree | Compare each module's real path with the real `src` path | mitigated |
| S-002 | low | injection | scanner tools | Source text in the HTML report could carry markup | Escape every value and set `default-src 'none'` | mitigated |
| S-003 | low | file-write | scanner tools | A report folder could escape the repo or follow a link | Refuse absolute and `..` paths, check each part with `lstat`, write with `wx` | mitigated |
| S-004 | low | integrity | scanner tools | A rounded score could pass the break threshold | Compare the raw ratio | mitigated |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-240: mitigated. See S-002.
- R-241: mitigated. See S-001 and S-003.
