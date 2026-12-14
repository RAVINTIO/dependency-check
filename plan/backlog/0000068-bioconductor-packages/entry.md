---
title: "Backlog Entry: 0000068 - Bioconductor packages"
summary: "Bioconductor packages in renv.lock get no record."
status: "open"
priority: "medium"
theme: "ecosystem-checks"
---
# Backlog Entry: 0000068 - Bioconductor packages

**Source feature:** 0000049-r

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-14

---

## Problem

The CRAN adapter skips `renv.lock` packages whose source is Bioconductor. OSV lists them in a `Bioconductor` ecosystem, so their advisories go unseen. See ADR-0043.

## Suggested Action

Add a `bioconductor` ecosystem id with OSV ecosystem `Bioconductor` and purl type `bioconductor`. Route Bioconductor records from `renv.lock` to it.

## Why Deferred

One lockfile feeding two ecosystem ids needs a change to the adapter contract.
