---
title: "Requirement: REQ-131 - sbt resolver"
summary: "An --sbt option resolves root build.sbt projects through sbt."
status: "active"
version: "0.50.0"
---
# Requirement: REQ-131 - sbt resolver

**Feature:** 0000067-sbt-resolver
**Source:** US-127
**Priority:** must-have

## User Story

As a Scala project owner, I see a report for a `build.sbt` project with no lock plugin.

## Functional Requirements
- The scan finds each root `build.sbt` with no `build.sbt.lock` beside it.
- With `--sbt`, the resolver runs sbt in the folder and the Maven adapter reads the classpath.
- Without `--sbt`, or when sbt fails, the `build.sbt` skips with a reason.

## Acceptance Criteria
- [ ] AC-1: Resolve
  - Given a root `build.sbt` and the `--sbt` option
  - When the scan runs
  - Then each Coursier jar on the runtime classpath gives a Maven record
- [ ] AC-2: Option off
  - Given a root `build.sbt` and no `--sbt` option
  - When the scan runs
  - Then the file skips with a reason that names `--sbt`
  - And a folder with `build.sbt.lock` reads the lock only
- [ ] AC-3: Failure
  - Given a missing or failing sbt
  - When the scan runs
  - Then the file skips with a reason
  - And a module `build.sbt` under a root one gives no entry

## Dependencies
- None.
