# Changelog (0000065-action-commit-lookup, 15 Dec 2026)

**Feature:** Action commit lookup
**Version:** 0.38.0
**PR:** [#45](https://github.com/RAVINTIO/dependency-check/pull/45). The north-star skill sets the link in its post-merge commit

## What changed

- The scan reads each commit-pinned action's tags from git's ref list on `github.com`, with no token.
- A pin with no tag comment takes the highest version tag on its commit, so advisory ranges match it.
- A tag comment that no tag on the commit carries gives way to the tag version. The workflow entry note counts both cases and names a failed read.
- `docs/github-actions.md` lists the rules. ADR-0051 records the design. Backlog entry 0000065 leaves the backlog.

## Why

A commit pin with no tag comment matched no advisory, and a wrong comment gave a wrong version.

## Deviations

- The scan reads git's ref list, not the GitHub API that the backlog entry named. It needs no token and no API quota.
- A wrong comment gives a note count, not a finding. A finding needs a check id and a contract change.

## Validation results

- Clean-clone `npm test`: 1458 passed, 0 failed.
- A live scan read `v41.0.0` for a bare `tj-actions/changed-files` pin, which then blocked on GHSA-mrrh-fwg8-r2c3.
- Security review: overall low, with no critical or high finding.

## Skipped phases

None
