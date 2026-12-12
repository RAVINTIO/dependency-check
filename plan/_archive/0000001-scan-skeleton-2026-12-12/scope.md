---
title: "Scope - scan-skeleton"
summary: "Defines explicit boundaries of what is in scope and out of scope."
status: "active"
version: "0.1.0"
---
# Scope - scan-skeleton

**Feature:** 0000001-scan-skeleton
**Version:** 0.1.0

## In Scope
- Repo discovery through `GET /user/repos` across owner, collaborator, and organisation-member affiliation, with paging.
- Fetch of the root `package-lock.json` on each default branch, and a local folder scan.
- Parsing of lockfile v2 and v3 `packages` entries with direct, dev, and depth.
- The check interface and the `integrity-missing` check.
- The risk score, the allow, warn, or block decision, and the warn threshold flag.
- JSON and Markdown reports written through a temporary file and a rename.
- The `dependency-check scan` CLI with exit codes 0 to 3.

## Out of Scope
- Every north-star check other than `integrity-missing`. Roadmap rows 2 to 12 add them.
- Other ecosystems and nested lockfiles in monorepos.
- A web UI, scheduled runs, and an availability target.

## Deferred
- Lockfile v1 (`dependencies` tree only). It blocks scans of npm 6 repos until a later row adds it.
