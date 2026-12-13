---
title: "Backlog Entry: 0000053 - yarn workspace manifests"
summary: "A Yarn workspace root marks no package dev, and its workspace dependencies never read direct."
status: "open"
priority: "medium"
theme: "lockfile-parsing"
---
# Backlog Entry: 0000053 - yarn workspace manifests

**Source feature:** 0000035-npm-lockfile-forms

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-13

---

## Problem

A classic `yarn.lock` holds no workspace entries. The scan reads only the root `package.json`, so a workspace root gets a note, every dev flag reads false, and workspace dependencies never read direct. See ADR-0027.

## Suggested Action

Expand the root `workspaces` globs against the GitHub tree or the local walk. Read each workspace `package.json` and add its fields to the direct set and the dev reachability roots.

## Why Deferred

Glob expansion over the tree and extra manifest reads doubled the scope of row 0000035.
