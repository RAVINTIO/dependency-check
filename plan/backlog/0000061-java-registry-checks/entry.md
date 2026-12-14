---
title: "Backlog Entry: 0000061 - Java registry checks and hashes"
summary: "Java packages get no licence, maintenance, or hash checks."
status: "open"
priority: "medium"
theme: "ecosystem-checks"
---
# Backlog Entry: 0000061 - Java registry checks and hashes

**Source feature:** 0000042-java-gradle

**Source phase:** P1

**Deferral source:** deliberate scope decision

**Date filed:** 2026-12-13

---

## Problem

The Maven adapter feeds OSV, hash, and SBOM results only. The licence and maintenance checks read the npm registry, so they skip Java packages. See ADR-0036.

## Suggested Action

Read licences and repo links from Maven Central POM files. Read SHA-256 hashes from `gradle/verification-metadata.xml`. Feed them to the licence and maintenance checks.

## Why Deferred

A POM client and a second Gradle file doubled the scope of row 0000042.
