---
title: "Risk Register - pnpm-11-lockfile"
summary: "Technical, operational, and security risks with their mitigations."
status: "active"
version: "0.17.0"
---
# Risk Register - pnpm-11-lockfile

**Feature:** 0000054-pnpm-11-lockfile
**Version:** 0.17.0
**Overall Risk Level:** low

## Risks

| ID | Category | Description | Likelihood | Impact | Mitigation | Status |
|----|----------|------------|------------|--------|-----------|--------|
| R-096 | technical | A later pnpm 11 release moves fields again | medium | medium | An unknown major still fails closed with exit 4 | open |
| R-097 | operational | A catalog miss drops a root, so a dev-only package reads runtime | low | low | Runtime is the strict side | open |

## Assumptions Logged as Risks

| ID | Assumption | Impact if Wrong | Status |
|----|-----------|----------------|--------|
| A-028 | pnpm 11 keeps one entry per `name@version` with no peer suffix | Two peer variants merge into one record | open |
