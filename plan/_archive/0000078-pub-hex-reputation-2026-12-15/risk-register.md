---
title: "Risk Register - pub-hex-reputation"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.58.0"
---
# Risk Register - pub-hex-reputation

**Feature:** 0000078-pub-hex-reputation
**Version:** 0.58.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-190 | technical | hex.pm changes its download fields | low | medium | A missing field gives no reputation finding | open |
| R-191 | technical | The `depends:` search misses some dependents | low | low | The rule only acts on a zero count, so a missed dependent can only add a warn | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-069 | hex.pm keeps `downloads.week` in the package record | A Hex package gets no reputation finding | open |
