---
title: "Backlog Entry: 0000062 - Maven resolution in GitHub mode"
summary: "A GitHub-mode scan skips every root pom.xml, as it has no checkout to resolve."
status: "open"
priority: "medium"
theme: "ecosystem-checks"
---
# Backlog Entry: 0000062 - Maven resolution in GitHub mode

**Source feature:** 0000043-java-maven

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-14

---

## Problem

A GitHub-mode scan skips each root `pom.xml` and exits 4. A person must clone the repo and scan it with `--path` and `--maven`. See ADR-0037.

## Suggested Action

Fetch the repo archive into a scratch folder and run the resolver there, behind the same opt-in flag. Isolate the run from the scan host where the platform allows it.

## Why Deferred

Running repo code on the scan host for every repo in an organisation needs its own security design.
