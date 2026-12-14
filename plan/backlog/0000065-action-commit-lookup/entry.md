---
title: "Backlog Entry: 0000065 - Action commit lookup"
summary: "A commit-pinned action with no tag comment matches no advisory."
status: "open"
priority: "medium"
theme: "ecosystem-checks"
---
# Backlog Entry: 0000065 - Action commit lookup

**Source feature:** 0000046-github-actions

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-14

---

## Problem

The GitHub Actions adapter takes a commit pin's version from its tag comment. A commit pin with no comment has no version, so no advisory range can hold it. See ADR-0040.

## Suggested Action

Look up the tags that point at each pinned commit through the GitHub API. Use the highest tag as the version. Also check that a tag comment matches its commit.

## Why Deferred

The lookup needs one API call per action and a token in local mode.
