---
title: "Requirement: REQ-004 - scan CLI"
summary: "Run the whole scan with one command and clear exit codes."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-004 - scan CLI

**Feature:** 0000001-scan-skeleton
**Source:** US-004
**Priority:** must-have

## User Story

As a repo owner, I run one command for the whole scan, so that I can repeat it on demand.

## Functional Requirements
- `dependency-check scan [--out DIR] [--path DIR] [--warn-threshold N]` runs the scan. `--out` defaults to `reports`.
- Without `--path`, the CLI reads `GITHUB_TOKEN`, lists repos, and scans each repo's root lockfile.
- With `--path`, the CLI scans `DIR/package-lock.json` and needs no token.
- A repo with no lockfile or an invalid one gets status `skipped` with the reason, and the scan goes on.
- A GitHub error on one repo's lockfile gets status `skipped` with reason `GitHub error {status}`. Auth and rate limit errors still stop the scan.
- A network failure or timeout on one repo's lockfile gets status `skipped` with reason `lockfile fetch failed: {error name}`.
- The CLI prints the report paths and the decision counts to stdout, and progress to stderr.
- Exit codes: 0 with no `block`, 1 with at least one `block`, 2 when the scan can't run or finish, 3 for a rate limit.
- Exit 2 covers a usage error, a missing or rejected token, a failed repo list, and any unexpected error.
- No output, report, or error message holds the token value.

## Acceptance Criteria
- [ ] AC-1: Missing token
  - Given `GITHUB_TOKEN` is unset and the command has no `--path` flag
  - When the owner runs `dependency-check scan`
  - Then the CLI exits 2 and the message names `GITHUB_TOKEN`
- [ ] AC-2: Skipped repo
  - Given two repos, one without a lockfile
  - When the scan runs
  - Then the report lists that repo as `skipped` with reason `no package-lock.json` and scores the other
- [ ] AC-3: Local scan
  - Given a folder holding a v3 lockfile
  - When the owner runs `dependency-check scan --path DIR --out OUT`
  - Then `OUT` holds one JSON and one Markdown report, and the exit code matches the decisions

## Dependencies
- REQ-001, REQ-002, and REQ-003.

## Input Validation

- [ ] Input source: `GITHUB_TOKEN` env var and CLI flags
- [ ] Allowed character pattern: `--warn-threshold` takes digits only, from 1 to 100
- [ ] maximum length: not applicable. The CLI passes the token only in the `Authorization` header.
- [ ] Failure behaviour: a bad flag exits 2 with the usage text
- [ ] Logging policy: the raw token is never logged
