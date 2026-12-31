---
title: "Requirement: REQ-187 - RubyGems content signals"
summary: "The scanner reads extconf.rb and rubygems_plugin.rb files of young gems and blocks install downloads."
status: "active"
version: "0.96.0"
---
# Requirement: REQ-187 - RubyGems content signals

**Feature:** 0000124-rubygems-content
**Source:** US-183
**Priority:** must-have

## User Story

As a maintainer, I see a block when a young gem downloads and runs code from `extconf.rb` or a plugin, so it never runs.

## Functional Requirements
- `downloadsAndRuns` also counts `eval` of a body from `Net::HTTP.get` or `URI.open`.
- `gem-archive.mjs` reads `rubygems.org/gems/{name}-{version}.gem`, checks its `sha256`, and reads `data.tar.gz` inside it.
- It lists each `extconf.rb` and `rubygems_plugin.rb` that downloads and runs code.
- The identity check reads the `.gem` of a version whose gem is under 30 days old. A hit blocks at 100 points.
- The corpus gains a malicious plugin sample and a benign plugin sample.

## Acceptance Criteria
- [ ] AC-1: Find the Ruby forms
  - Given an `eval` of a fetched body in Ruby
  - When `downloadsAndRuns` reads it
  - Then it returns true
  - But a plugin that registers a command returns false
- [ ] AC-2: Read and block a young gem
  - Given a young gem whose `.gem` holds a hit
  - When the identity check reads it
  - Then it blocks at 100 points, and a hash mismatch or failed read gives an info finding
- [ ] AC-3: Score the rule
  - Given the benchmark corpus
  - When the benchmark runs
  - Then `install-download` meets precision 1 and recall 1

## Dependencies
- None.
