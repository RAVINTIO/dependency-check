---
title: "Requirement: REQ-133 - Private registry hosts"
summary: "Dart and Elixir entries from a private registry skip the public registry lookups."
status: "active"
version: "0.52.0"
---
# Requirement: REQ-133 - Private registry hosts

**Feature:** 0000072-private-registry-hosts
**Source:** US-129
**Priority:** must-have

## User Story

As a Dart or Elixir project owner, I see no public registry data for a package from my private registry.

## Functional Requirements
- The pub parser sets `resolved` for a hosted entry whose URL is not pub.dev.
- The Mix parser sets `resolved` for a Hex entry whose repo is not `hexpm`.

## Acceptance Criteria
- [ ] AC-1: Private pub host
  - Given a hosted pub entry from `https://pub.acme.example`
  - When the scanner reads its release data
  - Then the record carries a `resolved` value
  - And no request goes to pub.dev
- [ ] AC-2: Private Hex repo
  - Given a Hex entry from repo `hexpm:acme`
  - When the scanner reads its release data
  - Then the record carries a `resolved` value
  - And no request goes to hex.pm
- [ ] AC-3: Public entries
  - Given pub.dev and `hexpm` entries
  - When the parsers read them
  - Then each `resolved` value stays empty

## Dependencies
- None.
