---
title: "ADR 0014: Whole-system rules from bug hunt round 5"
summary: "Bug hunt round 5 rules for partial reports, package identity, per-package 404 warnings, cached feed data, and hidden characters."
status: "accepted"
component: "scanner"
version: "0.3.5"
---
# ADR-0014 - Whole-system rules from bug hunt round 5

**Feature:** 0000028-bug-hunt-round-5
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-12T10:46:58Z

## Context

Bug hunt round 5 tested flows that cross modules. A rate limit after the first repo drops every result, so a block found earlier never reaches CI. The ADR-0011 all-404 rule warns on a whole repo, so one package version can get different decisions in different repos.

A failed EPSS lookup drops scores fetched earlier in the run. The parser checks the name in each path, but not an alias name or the version. A crafted entry can then share an OSV key and skip the lookup.

A local lockfile that fails to open, such as on a link loop, stops the whole scan. The Markdown report passes some hidden characters.

## Decision

- If a rate limit stops the scan after at least one repo, `runScan` raises `RateLimitError` with the partial report. The CLI writes it and exits 1 if it holds a block, else 3.
- A local lockfile that fails to open with a lasting error, such as `ELOOP` or `EACCES`, skips the repo with the code in the reason. A transient error, such as `EMFILE`, stops the scan with exit 2.
- The parser checks each name against the npm name rule. Each version must hold only letters, digits, and `.+-_`, up to 256 characters. A bad or missing value skips the repo.
- The all-404 warning applies to each package version, not to the repo. The OSV client keeps a 404 answer for the run.
- After an EPSS failure, the check still uses the scores that the client fetched earlier in the run.
- The Markdown report and lockfile reasons share one hidden character rule. Each hidden character shows as `?`. The rule covers Unicode control, format, surrogate, line separator, and paragraph separator characters. It also covers fillers and variation selectors.
- In the Markdown report, U+2028 and U+2029 become a space before the hidden character rule runs.
- This ADR records a rate limit form that the code already had and ADR-0011 left out. A 403 with `x-ratelimit-remaining: 0` counts as a rate limit.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Exit 3 on every late rate limit | One meaning per code | A found block reads as a pass to a gate that allows exit 3 | A block must decide the exit code |
| Count 404 answers across the run | Catches a wrong host | The decision still depends on repo order | One package version must get one decision |
| Drop a bad lockfile entry | Keeps the rest of the repo | The package escapes every check in silence | ADR-0010 skips an odd lockfile with a reason |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Fixes to the scan driver, CLI, lockfile parser, OSV and EPSS clients, known-vulnerability check, and Markdown report. |

## Consequences

**Positive:**
- A late rate limit keeps its found blocks. One package version gets one decision per run.

**Negative:**
- A repo with one damaged lockfile entry skips in full.

**Risks:**
- A partial report can read as a full scan (R-026).

## Related ADRs

- ADR-0010 - extends the odd-lockfile skip rule to names and versions
- ADR-0011 - narrows the all-404 rule to each package version
- ADR-0013 - widens the hidden character rule
