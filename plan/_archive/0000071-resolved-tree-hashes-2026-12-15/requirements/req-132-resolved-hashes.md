---
title: "Requirement: REQ-132 - Resolved hashes"
summary: "Maven and sbt resolved records take SHA-256 hashes of cached jars."
status: "active"
version: "0.51.0"
---
# Requirement: REQ-132 - Resolved hashes

**Feature:** 0000071-resolved-tree-hashes
**Source:** US-128
**Priority:** must-have

## User Story

As a JVM project owner, I see a SHA-256 hash for each resolved package whose jar sits in the local cache.

## Functional Requirements
- After a resolver run, the scanner hashes each cached jar and appends a hash line to the resolver text.
- The Maven and sbt parsers take each hash line as the integrity of its record.

## Acceptance Criteria
- [ ] AC-1: sbt
  - Given an sbt classpath jar that exists
  - When the sbt resolver runs
  - Then the record carries the SHA-256 of that jar
- [ ] AC-2: Maven
  - Given a Maven record whose jar sits in the local Maven repo
  - When the Maven resolver runs
  - Then the record carries the SHA-256 of that jar
- [ ] AC-3: Missing jar
  - Given a jar missing from the cache
  - When the resolver runs
  - Then the record keeps no hash
  - And resolver text with no hash lines parses as before

## Dependencies
- None.
