---
title: "ADR 0016: Name trap rules"
summary: "How the scanner flags typosquatting against popular names and dependency confusion for private names."
status: "proposed"
component: "scanner"
version: "0.5.0"
---
# ADR-0016 - Name trap rules

**Feature:** 0000005-name-traps
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-12T14:57:07Z

## Context

An attacker can publish a name one character from a popular package, so a mistyped install gets it. An attacker can also publish a private internal name on the public registry. A wrong registry setting then installs the attacker's copy. The north star asks the scanner to flag both traps. ADR-0015 sends no private name to the public registry, and a confusion check needs that lookup.

## Decision

- The popular names come from `wooorm/npm-high-impact`, read from `raw.githubusercontent.com` once per run.
- The client reads single-quoted valid npm names from the file as text. It never runs the file.
- A name on the full list never warns. Typosquat targets are the first 5,000 unscoped names.
- An unscoped name of 4 or more characters warns with 40 points in 2 cases:
  - It sits one edit from a target. An edit is an insert, delete, change, or swap of neighbours.
  - It equals a target once both drop `-`, `_`, and `.`.
- Git, `file:`, `link:`, and bundled entries get no typosquat finding, as npm never fetches them by name.
- For an entry on another registry host, the scanner looks up the name on the public registry. This replaces the ADR-0015 rule for these entries only.
- A public twin with the same version and a matching hash is a mirror and gives no finding.
- A public twin without the version or the hash warns with 40 points.
- A name the public registry lacks gets a 0-point info finding. It advises a placeholder, or a scope claim for a scoped name.
- Public lookups of private names use their own registry client. Their failure never stops the registry identity lookups.
- A mirror needs every lockfile digest of a shared algorithm on the public registry. npm accepts a tarball that matches any one digest.
- The CLI flag `--no-public-lookup` stops every public lookup of a private-host name.
- A list or lookup failure gives a 0-point info finding, as ADR-0011 sets for feeds.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| npm downloads API | Live counts | Not on the session network, and one call per name | The list ranks names in one download |
| A list copied into the repo | Works offline | Goes stale, and adds 500 KB to the repo | The north star prefers live sources |
| Run the list file as a module | No parser needed | Runs third-party code | It gives a remote host code execution |
| Block a near-miss name | Stops a typosquat at once | Blocks many legitimate names | A warn asks for review |
| Public lookup off by default | No name leaves the network | The confusion rule stays dormant | Most owners want the check, and the flag stops it |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Adds the popular names client, the `name-traps` check, and the `--no-public-lookup` flag. |

## Consequences

**Positive:**
- A mistyped name and a private name with a public twin both warn.

**Negative:**
- Private-host names reach the public registry unless the owner passes the flag.

**Risks:**
- A legitimate name one edit from a popular one warns (R-036).

## Related ADRs

- ADR-0011 - applies the feed failure rule to the list
- ADR-0015 - narrows its private-name rule for private-host entries
