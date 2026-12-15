---
title: "ADR 0056: Ruby registry checks"
summary: "How the licence and maintenance checks serve gems from the RubyGems version API."
status: "accepted"
component: "scanner"
version: "0.43.0"
---
# ADR-0056 - Ruby registry checks

**Feature:** 0000058-ruby-registry-checks
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T04:14:06Z

## Context

ADR-0033 reads `Gemfile.lock`, and the licence and maintenance checks skip gems. ADR-0054 set a release-data shape for both checks. deps.dev serves the `rubygems` system, but holds no record for a yanked gem. RubyGems answers 404 for it.

## Decision

- A RubyGems client reads `https://rubygems.org/api/v2/rubygems/{name}/versions/{version}.json` with no token. It caches each body per scan and caps it at 1 MB.
- The client asks only for a gem whose lockfile source is `rubygems.org` or unknown. Other gems get no request and no finding.
- Several `licenses` join with `OR`, as a gemspec list offers a choice.
- A 404 returns `found: false` and `yanked: true`. The maintenance check now warns on `yanked` before it reads `found`, with the reason "version yanked or removed from RubyGems".
- A GitHub `source_code_uri` or `homepage_uri` gives the homepage.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| deps.dev `rubygems` | Shares the ADR-0054 client, but cannot tell a yanked gem from an unknown one | Rejected |
| The RubyGems versions list for each gem | Names yanked versions apart from removed ones, but reads every version of the gem | Rejected |
| `AND` for several licences | Gemspec docs describe the list as a choice | Rejected |

## Consequences

- Gems gain licence and maintenance findings, with one RubyGems read per version per scan.
- A gem that RubyGems removed for another reason also reads as yanked. The reason names both causes.
