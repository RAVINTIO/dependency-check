---
title: "Backlog Entry: 0000015 - report file mode"
summary: "Scan reports list private repo names and use the default file mode."
status: "open"
priority: "low"
theme: "scan-reports"
---
# Backlog Entry: 0000015 - report file mode

**Source feature:** 0000001-scan-skeleton

**Source phase:** P3

**Deferral source:** tech debt

**Date filed:** 2026-12-12

---

## Problem

`writeReport` in `src/scanner/lib/report.mjs` writes reports with the default file mode. A report names private repos. Security finding S-003 accepted the risk.

## Suggested Action

Write each report file with mode 0600.

## Why Deferred

Low severity for a CLI that the owner runs in their own folder.
