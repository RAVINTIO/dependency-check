---
title: "ADR 0026: Ecosystem adapters and lockfile search"
summary: "How the scanner splits ecosystem parsing from the checks, finds every lockfile in a repo, reads workspace dependencies as direct, and fails the gate on an unread lockfile."
status: "accepted"
component: "scanner"
version: "0.14.0"
---
# ADR-0026 - Ecosystem adapters and lockfile search

**Feature:** 0000034-ecosystem-adapters
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-13T13:52:00Z

## Context

ADR-0025 extends the scanner to every major ecosystem. The scanner reads one `package-lock.json` at the repo root today, and every check assumes npm. Monorepos hide most lockfiles. A scan that reads nothing exits 0, so a CI gate passes with nothing checked. The north star says a skip never passes as clean. Exit codes 0 to 3 already carry meanings, and exit 3 means a GitHub rate limit.

## Decision

- **Adapters.** `lib/ecosystems.mjs` lists one adapter per ecosystem. An adapter holds an id, an OSV ecosystem name, a purl type, its lockfile names, and a parse function. This row ships only the npm adapter.
- **Check filter.** Each check lists the adapter ids it serves in `ecosystems`. The scorer skips a check for a package of another ecosystem. Every current check lists npm, so npm scores stay the same.
- **Search.** A GitHub scan sends one recursive tree call on the default branch, then one contents call per lockfile. A local scan walks the `--path` folder without following links.
  - The search skips `node_modules` paths and keeps at most 100 lockfiles in path order.
  - A truncated tree scans the lockfiles it lists. A `**` entry, such as `**/package-lock.json`, records the skip.
- **Report.** Each repo entry lists its lockfiles with a path, ecosystem, status, and reason. Each package names its ecosystem and lockfile.
- **Context.** Each lockfile gets its own check context and direct set. The import read runs once per repo.
- **Workspaces.** Each `packages` key inside the repo with no `node_modules` segment, other than the root, adds its declared names to the direct set.
  - A hoisted copy counts as direct for a workspace only when the workspace holds no nested copy of that name.
  - A key with a `..` segment, such as a `file:` target, never counts. The scan reads no imports outside the repo.
- **Failures.** A tree 404 raises, so a missing branch never reads as a repo with no lockfile. Only a 409, an empty repo, gives an empty tree.
  - A rate limit inside a repo keeps the lockfiles it scanned for the partial report. The rest record a skip.
- **Gate.** The run exits 4 when a found lockfile goes unread, or when no lockfile scans. Exit 2, exit 3, and exit 1 take precedence in that order. `--allow-skips` turns exit 4 into 0.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Code search API for lockfile names | One call per name across all repos | Rate limit of 10 calls a minute, stale index, and no private repo guarantee | Misses lockfiles, so a gate could pass unread code |
| Contents API per folder | No large answer | One call per folder, which grows with the repo | Unbounded call count |
| Exit 0 with a report warning for unread lockfiles | Keeps the old contract | A gate still passes with nothing read | Breaks the north-star rule |
| Reuse exit 3 for unread lockfiles | No new code | Exit 3 already means a rate limit | One code with two meanings misleads a CI job |
| One check context per repo | Fewer prepare calls | The unused rule mixes direct sets across lockfiles | Wrong direct set per lockfile |
| Skip test fixture folders by name | Less noise | Folder names vary, and a skip hides real lockfiles | A hidden lockfile breaks the gate rule |

## Consequences

**Positive:**
- A later ecosystem row adds one adapter and widens the check lists it can serve.
- Monorepo lockfiles reach the checks, and the report names each one.
- A CI gate fails when it reads less than it found.

**Negative:**
- A CI job that treats any non-zero code as a block sees exit 4 as a failure. `--allow-skips` restores the old result.
- Test fixture lockfiles appear in the report.
- Each lockfile runs its own prepare step, so a monorepo sends more feed calls.
