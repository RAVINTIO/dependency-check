---
title: "Backlog Entry: 0000059 - PHP registry checks"
summary: "PHP packages get no maintenance or abandoned checks."
status: "open"
priority: "medium"
theme: "ecosystem-checks"
---
# Backlog Entry: 0000059 - PHP registry checks

**Source feature:** 0000040-php

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-13

---

## Problem

The Packagist adapter feeds OSV, hash, and SBOM results only. The licence and maintenance checks read the npm registry, so they skip PHP packages. See ADR-0034.

## Suggested Action

Read repo links and the `abandoned` flag from the Packagist API. Feed the lockfile licences to the licence check. Feed the links to the maintenance check.

## Why Deferred

A Packagist client and its checks doubled the scope of row 0000040.
