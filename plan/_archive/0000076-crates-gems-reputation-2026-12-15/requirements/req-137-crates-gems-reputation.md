---
title: "Requirement: REQ-137 - Rust and Ruby reputation"
summary: "Check crate and gem hashes against their registries, and weigh crate reputation."
status: "active"
version: "0.56.0"
---
# Requirement: REQ-137 - Rust and Ruby reputation

**Feature:** 0000076-crates-gems-reputation
**Source:** US-133
**Priority:** must-have

## User Story

As a Rust or Ruby project owner, I see a block on a forged lockfile hash and a warn on a suspicious young crate.

## Functional Requirements
- A crates.io client reads index hashes and crate download data.
- A RubyGems client reads version hashes.
- The registry identity check compares each crate or gem hash with its registry.
- The reputation check weighs young crates by their downloads and dependents.

## Acceptance Criteria
- [ ] AC-1: Registry hash
  - Given a crates.io record whose `Cargo.lock` checksum differs from the index `cksum`
  - When the registry identity check runs
  - Then it blocks
  - And a RubyGems record with a differing `CHECKSUMS` hash blocks too
- [ ] AC-2: Crate reputation
  - Given a crate created 60 days ago with over half its 30-day downloads in the last 7 days
  - When the reputation check runs
  - Then it warns on a download spike
- [ ] AC-3: Failed read
  - Given a registry read that fails
  - When the registry identity check runs
  - Then it gives an `info` finding
  - And a crate from another registry gets no request

## Dependencies
- None.
