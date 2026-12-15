---
title: "Requirement: REQ-123 - Ruby checks"
summary: "The licence and maintenance checks serve gems from the RubyGems version API."
status: "active"
version: "0.43.0"
---
# Requirement: REQ-123 - Ruby checks

**Feature:** 0000058-ruby-registry-checks
**Source:** US-119
**Priority:** must-have

## User Story

As a Ruby project owner, I see licence and maintenance findings for gems.

## Functional Requirements
- A RubyGems client reads each gem version once per scan.
- The licence check judges the RubyGems licences, joined by `OR`.
- The maintenance check warns on a yanked version and reads Scorecard for a GitHub source repo.

## Acceptance Criteria
- [ ] AC-1: Licence
  - Given a gem whose RubyGems version lists licences
  - When the licence check runs
  - Then it judges those licences joined by `OR`
- [ ] AC-2: Yanked
  - Given a `rubygems.org` gem version that RubyGems answers with 404
  - When the maintenance check runs
  - Then it gives a warn with the reason "version yanked or removed from RubyGems"
- [ ] AC-3: Failed read
  - Given a RubyGems read that fails
  - When both checks run
  - Then the licence check gives no finding and the maintenance check gives an info finding

## Dependencies
- None.
