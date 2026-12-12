---
title: "Backlog Entry: 0000031 - an empty scan passes the gate"
summary: "A scan that skips every repo exits 0, so a CI gate passes with nothing checked."
status: "open"
priority: "low"
theme: "scan-reports"
---
# Backlog Entry: 0000031 - an empty scan passes the gate

**Source feature:** 0000028-bug-hunt-round-5

**Source phase:** P0

**Deferral source:** scope

**Date filed:** 2026-12-12

---

## Problem

A scan that skips every repo exits 0, so a CI gate passes with nothing checked.

## Suggested Action

Add an option, or a default, that exits non-zero when the scan reads no lockfile. Name the rule in the usage doc.

## Why Deferred

It changes a documented exit code, so the human should choose the default.
