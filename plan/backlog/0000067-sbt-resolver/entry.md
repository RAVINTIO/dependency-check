---
title: "Backlog Entry: 0000067 - sbt resolver"
summary: "An sbt repo without the lock plugin gets no report."
status: "open"
priority: "high"
theme: "ecosystem-checks"
---
# Backlog Entry: 0000067 - sbt resolver

**Source feature:** 0000048-scala

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-14

---

## Problem

The scanner reads `build.sbt.lock` only. Most sbt repos do not use the `sbt-dependency-lock` plugin, so they get no report. See ADR-0042.

## Suggested Action

Add an `--sbt` option, like `--maven`. It runs `sbt` on a local project, lists the resolved modules, and feeds them to the Maven adapter.

## Why Deferred

This session had no `sbt` program to build and test a resolver against.
