---
title: "ADR 0040: GitHub Actions adapter"
summary: "How the scanner reads workflow uses lines and judges each action pin."
status: "accepted"
component: "scanner"
version: "0.28.0"
---
# ADR-0040 - GitHub Actions adapter

**Feature:** 0000046-github-actions
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-14T06:05:44Z

## Context

GitHub runs the workflow files in the root `.github/workflows/` folder. Each `uses:` line names an action repo and a ref. A tag or branch ref can move to new code. OSV names the ecosystem `GitHub Actions` but returns no advisory for a version query in it.

## Decision

- An adapter with id `actions` matches the workflow folder by path pattern, as workflow files have no fixed name.
- A line reader takes each `uses:` line. Each action or reusable workflow gives one record named `owner/repo` in lowercase.
- A commit pin resolves to `git+https://github.com/owner/repo#commit` and takes its tag comment as the version.
- A tag or branch pin gets a 20-point `integrity-missing` warning that names the pin.
- The OSV query sends the name alone. The check keeps each advisory whose range holds the version, with any leading `v` dropped.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Query OSV with the version | Same path as other ecosystems, but OSV returns nothing | Rejected |
| Look up each tag's commit through the GitHub API | Exact, but one call per action and a token in local mode | Deferred to a backlog entry |
| A new pin check | Clear, but repeats the hash check's job | Rejected |

## Consequences

- Workflow actions get OSV, pin, and SBOM results.
- A major tag such as `v44` compares as `44.0.0`, so a later fixed patch still warns.
