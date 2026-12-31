---
title: "Requirement: REQ-185 - Exfiltration rule"
summary: "The scanner flags code that sends environment data, command output, or credential files to the network."
status: "active"
version: "0.94.0"
---
# Requirement: REQ-185 - Exfiltration rule

**Feature:** 0000122-exfiltration
**Source:** US-181
**Priority:** must-have

## User Story

As a maintainer, I see a block when an install script sends my secrets to the network, so that they stay private.

## Functional Requirements
- `sendsSecrets(text)` needs the network capability and one secret source.
- A source is the whole `process.env` passed to a serialiser, a recon command in a `child_process` call, or a credential path literal.
- The rule folds string literals, so a joined or decoded command or path counts.
- `summariseTar` lists `exfiltratingInstallFiles`, from the same install files as `hiddenInstallFiles`.
- The identity check blocks a version with an install script and a listed file, at 100 points.
- The corpus floor for `exfiltration` is precision 1 and recall 1.

## Acceptance Criteria
- [ ] AC-1: Find a secret sent to the network
  - Given a file with a network sink and a secret source
  - When `sendsSecrets` reads it
  - Then it returns true
  - But a single variable, `env: process.env`, or no network returns false
- [ ] AC-2: Block the install file
  - Given a tarball whose `postinstall` runs a file that sends secrets
  - When the identity check reads the version
  - Then it blocks at 100 points
- [ ] AC-3: Score the rule
  - Given the benchmark corpus
  - When the benchmark runs
  - Then `exfiltration` meets precision 1 and recall 1

## Dependencies
- None.
