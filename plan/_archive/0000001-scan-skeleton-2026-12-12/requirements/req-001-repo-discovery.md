---
title: "Requirement: REQ-001 - repo discovery"
summary: "List every repo that the token can reach across the owner's organisations."
status: "active"
version: "0.1.0"
---
# Requirement: REQ-001 - repo discovery

**Feature:** 0000001-scan-skeleton
**Source:** US-001
**Priority:** must-have

## User Story

As a repo owner, I list every repo across my organisations, so that no repo escapes the scan.

## Functional Requirements
- `listRepos({ token, fetch, apiBase })` calls `GET {apiBase}/user/repos` with `affiliation=owner,collaborator,organization_member`, `per_page=100`, and `page=N`.
- It requests the next page while the current page holds 100 entries.
- It returns one entry per `full_name` with `fullName`, `owner`, `name`, `defaultBranch`, `archived`, and `private`.
- Each call sends `Authorization: Bearer {token}`, `Accept: application/vnd.github+json`, and `X-GitHub-Api-Version: 2022-11-28`.
- Each call aborts after 30 seconds.
- A 401 response raises `AuthError`. A 403 or 429 response with `x-ratelimit-remaining: 0` raises `RateLimitError`.

## Acceptance Criteria
- [ ] AC-1: Every page, each repo once
  - Given the API returns 100 repos on page 1 and 2 repos on page 2, one of them also on page 1
  - When `listRepos` runs
  - Then it returns 101 repos and keeps the `archived` flag of each
- [ ] AC-2: No repos
  - Given the API returns an empty page 1
  - When `listRepos` runs
  - Then it returns an empty list after one call
- [ ] AC-3: Rejected token
  - Given the API returns 401
  - When `listRepos` runs
  - Then it raises `AuthError` and the message omits the token

## Dependencies
- GitHub REST API.
