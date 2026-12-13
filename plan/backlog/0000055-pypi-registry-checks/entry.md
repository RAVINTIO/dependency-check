---
title: "Backlog Entry: 0000055 - PyPI registry checks"
summary: "PyPI packages get no licence, maintenance, reputation, or registry checks."
status: "open"
priority: "medium"
theme: "ecosystem-checks"
---
# Backlog Entry: 0000055 - PyPI registry checks

**Source feature:** 0000036-python

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-13

---

## Problem

The PyPI adapter feeds OSV, hash, and SBOM results only. The licence, maintenance, reputation, and registry checks read the npm registry, so they skip PyPI packages. See ADR-0030.

## Suggested Action

Add a PyPI JSON client for `pypi.org/pypi/{name}/{version}/json`. Feed its licence, upload time, and project URLs to the licence and maintenance checks. Also read `pdm.lock` and `pylock.toml`.

## Why Deferred

A registry client and its checks doubled the scope of row 0000036.
