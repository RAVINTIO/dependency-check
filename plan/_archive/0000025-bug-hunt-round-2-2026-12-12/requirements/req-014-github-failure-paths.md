---
title: "Requirement: REQ-014 - GitHub failure paths"
summary: "Stop on any GitHub rate limit, bound the repo list, check repo records, and keep the token out of every error."
status: "active"
version: "0.3.2"
---
# Requirement: REQ-014 - GitHub failure paths

**Feature:** 0000025-bug-hunt-round-2
**Source:** US-014
**Priority:** must-have

## User Story

As a repo owner, I get exit 3 on any GitHub rate limit, so that I know to wait and rerun.

## Functional Requirements
- A 429, or a 403 with `retry-after`, raises `RateLimitError`. The reset time is now plus `retry-after` seconds.
- An `x-ratelimit-reset` value that is empty or out of range gives a null reset time, not an exception.
- The repo list ends when a page adds no new repo, with no error. It raises `GitHubError` after 1,000 pages.
- A repo list body that is not an array raises `GitHubError` that names the shape.
- The list leaves out a record without a string `full_name`. `archived` is true only when the record holds `true`. A non-string `default_branch` fetches the default branch with no `ref`.
- The CLI refuses a token with whitespace or control characters before any request, without quoting it.
- The client cancels every failure body (backlog 0000029).

## Acceptance Criteria
- [ ] AC-1: Secondary rate limit
  - Given a 429 on the repo list, and a 403 with `retry-after: 60` on a lockfile
  - When the scan runs
  - Then each run exits 3 and names the reset time
- [ ] AC-2: Bounded and checked list
  - Given a server that always returns 100 records, and records without `full_name` or with `archived: "yes"`
  - When the scan lists repos
  - Then the list ends when a page adds no new repo, and the report holds only valid repos with boolean `archived`
- [ ] AC-3: Token safety
  - Given `GITHUB_TOKEN` with a newline and a trailing space
  - When the CLI starts
  - Then it exits 2, and stderr holds no part of the token

## Dependencies
- None.
