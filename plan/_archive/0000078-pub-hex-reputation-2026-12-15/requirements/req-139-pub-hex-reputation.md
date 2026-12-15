---
title: "Requirement: REQ-139 - Dart and Elixir reputation"
summary: "Check pub and Hex packages against their registries, and weigh Hex reputation."
status: "active"
version: "0.58.0"
---
# Requirement: REQ-139 - Dart and Elixir reputation

**Feature:** 0000078-pub-hex-reputation
**Source:** US-135
**Priority:** must-have

## User Story

As a Dart or Elixir project owner, I see a block on a forged hash and a warn on an unused young Hex package.

## Functional Requirements
- A pub client reads archive hashes.
- A Hex client reads release hashes, weekly downloads, and dependents.
- The registry identity check compares pub and Hex hashes.
- The reputation check weighs young Hex packages by downloads and dependents.

## Acceptance Criteria
- [ ] AC-1: Registry identity
  - Given a public pub record whose `pubspec.lock` hash differs from pub.dev
  - When the registry identity check runs
  - Then it blocks
  - And a Hex record whose `mix.lock` hash differs from hex.pm blocks too
- [ ] AC-2: Hex reputation
  - Given a Hex package created 60 days ago with heavy weekly downloads and no dependents
  - When the reputation check runs
  - Then it warns that nothing uses it
- [ ] AC-3: Failed read
  - Given a registry read that fails
  - When the registry identity check runs
  - Then it gives an `info` finding
  - And a record from a private host gets no request

## Dependencies
- None.
