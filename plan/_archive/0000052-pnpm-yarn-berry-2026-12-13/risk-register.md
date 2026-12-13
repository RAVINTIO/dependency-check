---
title: "Risk Register - pnpm-yarn-berry"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.16.0"
---
# Risk Register - pnpm-yarn-berry

**Feature:** 0000052-pnpm-yarn-berry
**Version:** 0.16.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-091 | technical | A real lockfile uses a YAML form outside the subset | low | medium | Tests read four real pnpm files and one Berry file, and a failure fails closed with exit 4 | open |
| R-092 | security | A crafted YAML file exhausts the stack or pollutes a prototype | low | high | No recursion over lines, flow nesting capped at 32, and maps with no prototype | open |
| R-093 | security | A pnpm or Yarn 2+ package skips registry identity, as the lockfile names no registry | high | medium | An info finding names the skip, and OSV and the other checks still run | open |
| R-094 | technical | A pnpm peer suffix in an unexpected form hides an edge | low | low | An unknown edge drops, so dev flags lean runtime | open |
| R-095 | operational | The env document adds pnpm's own platform packages | high | low | They read dev | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-026 | pnpm and Yarn write no YAML outside the subset | The lockfile reads as unread with a line number, and the run exits 4 | open |
| A-027 | A Yarn 2+ resolution always reads `name@protocol:reference` | A record takes a wrong name, and the lockfile may read as unread | open |
