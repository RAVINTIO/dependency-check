---
title: "Backlog Entry: 0000030 - shrinkwrap lockfile"
summary: "The scan never reads npm-shrinkwrap.json, which npm prefers over package-lock.json."
status: "open"
priority: "low"
theme: "lockfile-parsing"
---
# Backlog Entry: 0000030 - shrinkwrap lockfile

**Source feature:** 0000027-bug-hunt-round-4

**Source phase:** P0

**Deferral source:** scope

**Date filed:** 2026-12-12

---

## Problem

`src/scanner/lib/scan.mjs` reads only `package-lock.json`. When a repo holds `npm-shrinkwrap.json`, npm installs from it, so the scan can miss what npm installs.

## Suggested Action

Read `npm-shrinkwrap.json` first when it exists, for local folders and GitHub repos. Name the rule in the usage doc.

## Why Deferred

It changes which file the scan reads, so it is a feature, not a fix.
