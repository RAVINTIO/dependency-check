---
title: "Security Report - 0000103-mutator-breadth"
summary: "Security review of the mutator families."
---
# Security Report - 0000103-mutator-breadth

## Summary

Overall risk: low. The new modules read text and return text. They touch no file and start no process.

## Findings

| ID | Severity | Category | Component | Description | Recommendation | Status |
|----|----------|----------|-----------|-------------|----------------|--------|
| S-001 | low | denial-of-service | scanner tools | A 100k-character regex literal made the Regex family run for minutes | Skip regex literals over 2048 characters | mitigated |
| S-002 | informational | denial-of-service | scanner tools | Hostile 100k-character inputs through the tokeniser and families | Each finished in 200 ms or less. No change needed | accepted |

## Dependency Audit

| Package | Current Version | Known CVEs | Severity | Action Required |
|---------|----------------|------------|----------|----------------|
| none added | - | none | - | none |

## Risk register cross-check

- R-235: mitigated. A labelled or `case` block now reads as a block.
- R-236: accepted. known-vulnerability scored 89.6%, and backlog 0000110 tracks it.
