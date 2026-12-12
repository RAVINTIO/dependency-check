---
title: "ADR 0015: Registry identity rules"
summary: "How the scanner checks each lockfile entry against the npm registry for existence, hash, tarball URL, and age."
status: "proposed"
component: "scanner"
version: "0.4.0"
---
# ADR-0015 - Registry identity rules

**Feature:** 0000004-registry-identity
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-12T14:41:20Z

## Context

The scanner trusts each lockfile entry. A forged entry can name a package that the registry lacks, or a version that npm removed for malware. It can also carry a hash or a tarball URL that differs from the registry. A brand-new package or version is the main sign of slopsquatting. The north star asks the scanner to check identity against the registry, and to reuse registry APIs.

## Decision

- The scanner fetches the full packument from `https://registry.npmjs.org/{name}` once per name per run. A scoped name sends its slash as `%2F`.
- At most 8 registry calls run at once. Each call aborts after 30 seconds and uses the shared 50 MB body cap.
- A network failure, a timeout, a 429, or a 5xx answer stops every later registry call in the run, as ADR-0011 sets for EPSS.
- Any other failure affects that name only.
- The `registry-identity` check gives these findings:

| Case | Severity | Points |
|------|----------|--------|
| The registry does not know the name | block | 80 |
| The packument lists no versions, or not this version | block | 80 |
| A digest of a shared algorithm differs | block | 100 |
| The tarball URL names another package or version | block | 80 |
| The tarball URL uses `http:` on the npm registry host | warn | 20 |
| The version is under 7 days old | warn | 20 |
| The package is under 30 days old | warn | 20 |
| No shared hash algorithm | info | 0 |
| Git, `file:`, `link:`, bundled, or other-host entry | info | 0 |
| The registry lookup failed | info | 0 |

- The registry `dist.shasum` counts as a `sha1` digest.
- The npm registry host means `registry.npmjs.org` or its mirror `registry.yarnpkg.com`.
- An entry on any other host sends no request, so a private name never reaches the public registry.
- A date in the future counts as age 0. A missing or invalid date gives no age finding.
- The code sets the age limits. A CLI option for them stays out of scope.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Abbreviated packument (`application/vnd.npm.install-v1+json`) | Smaller body | Holds no publish date per version | The age check needs `time` |
| Version document (`/{name}/{version}`) | Smallest body | One call per version, and no dates | More calls and no age data |
| deps.dev API | One source for several rows | Not on the session network, and lags the registry | The registry is the source of truth |
| Look up other-host entries on the public registry | Catches more forged entries | Sends a private name to a public host | It leaks the name that dependency confusion needs |
| Block a brand-new version | Stops slopsquatting at once | Blocks every fresh release for a week | A warn asks for review without a stop |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Adds the registry client and the `registry-identity` check, and wires them into the default checks. |

## Consequences

**Positive:**
- A forged or removed entry blocks. A brand-new package or version gets a review.

**Negative:**
- Each scan sends one registry call per unique name.

**Risks:**
- The registry rate-limits a large scan (R-030).

## Related ADRs

- ADR-0004 - adds a check through the plug-in interface
- ADR-0011 - applies the run-wide failure rule to the registry
- ADR-0012 - reuses the unhashed source rule for skips
