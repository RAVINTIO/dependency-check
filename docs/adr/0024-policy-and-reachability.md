---
title: "ADR 0024: Policy and reachability"
summary: "How the scanner reads source imports, flags unused dependencies, weighs dev-only advisories, and applies a package allowlist."
status: "accepted"
component: "scanner"
version: "0.13.0"
---
# ADR-0024 - Policy and reachability

**Feature:** 0000012-policy-reachability
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-13T12:13:38Z

## Context

North star areas 2 and 7 ask for reachability, an approved list, unused-dependency flags, and transitive scoring. OSV npm records carry no function data, so no data source names the vulnerable function. The lockfile marks each dev-only entry. ADR-0012 keeps points in 0 to 100, so no check can subtract another check's points.

## Decision

- The scan reads the package names that each repo's source imports.
  - A local scan walks the `--path` folder and never follows a link.
  - A GitHub scan reads the default branch archive. The token goes to the API host only.
- A direct runtime dependency that no source file or root script imports adds 10 points.
- An advisory `warn` on a dev-only package carries half its points.
- A block stays a block, whatever the dev flag or the allowlist says.
- `--allow-package NAME` or `NAME@VERSION` makes a matching version decide `allow`, with an info finding.
- `--no-imports` turns the source read off.
- Repo entries gain `importScan`. The change is additive.
- The scan already scores every lockfile entry and reports its depth, so the transitive area needs no change.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Function-level reachability | Cuts the most noise | No npm data source | OSV npm records hold no function names |
| Halve advisories that no file imports | Cuts more noise | A computed import would hide a real risk | The dev flag comes from the lockfile, not a guess |
| A policy file | Many settings at once | A file format to design | Flags cover each setting, and a script can repeat them |
| Warn on any package off the allowlist | Strict policy | Warns on every package of a typical repo | The allowlist relaxes, and the checks judge the rest |
| Read imports through the GitHub contents API | No archive download | One call per file | The archive costs 1 download per repo |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Adds the import reader, the archive client, the `unused-dependency` check, the dev-only weight, and 2 flags. Repo entries gain 1 field. |

## Consequences

**Positive:**
- A runtime dependency that nothing imports shows up for review.
- Dev tool advisories weigh less than runtime ones.

**Negative:**
- A GitHub scan downloads 1 archive per repo.
- A package that the code loads through a computed name reads as unused.

**Risks:**
- An allowlist entry can hide a warn (R-078). It never hides a block.
- The token could leak to the archive host (R-077). The client sends the redirect request without it.

## Related ADRs

- ADR-0012 - points stay in 0 to 100
- ADR-0019 - weak signs never warn alone
