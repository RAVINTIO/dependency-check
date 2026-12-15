---
title: "ADR 0051: Action commit tags"
summary: "How the scanner reads the tags of commit-pinned actions to set their versions."
status: "proposed"
component: "scanner"
version: "0.38.0"
---
# ADR-0051 - Action commit tags

**Feature:** 0000065-action-commit-lookup
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T03:44:42Z

## Context

ADR-0040 took a commit pin's version from its tag comment, or else kept the commit. OSV ranges for actions hold tag versions, so a commit version matches none. A comment can also name the wrong tag.

## Decision

- The scan reads each action repo's refs from `https://github.com/{owner}/{repo}.git/info/refs?service=git-upload-pack`, once per scan, with no token.
- A parser maps each commit to its tags. An annotated tag maps through its peeled line.
- A pin reads the highest version tag on its commit. A comment that a tag on the commit carries stays.
- The workflow entry note counts the pins that tags set, the comments that gave way, and a failed read.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| The GitHub tags API | One paged call per repo, a rate limit, and a token in local mode | Rejected |
| A finding for a wrong comment | Clear signal, but a check id and a contract change | Deferred to a later row |

## Consequences

- Commit-pinned actions match advisory ranges.
- A scan adds one ref read of up to about 100 KB per action repo with a commit pin.
