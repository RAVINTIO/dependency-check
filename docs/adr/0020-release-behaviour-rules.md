---
title: "ADR 0020: Release behaviour rules"
summary: "How the scanner compares each version with its previous release for install scripts, publisher, patch dependencies, and size."
status: "proposed"
component: "scanner"
version: "0.9.0"
---
# ADR-0020 - Release behaviour rules

**Feature:** 0000008-release-behaviour
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-13T02:49:44Z

## Context

The north star asks the scanner to compare each version with the one before it. Takeovers such as ua-parser-js and event-stream shipped a release that added an install script or a dependency. A sample of 594 release pairs from 30 popular packages showed no added install script. It showed 17 first-time publishers and 7 patch releases with a new dependency.

## Decision

- The previous release is the highest lower version under semver order. A stable version skips prereleases.
- An install script that the previous release lacked warns with 40 points.
- A changed install script adds 10 points.
- A publisher with no earlier release adds 10 points. GitHub Actions with provenance counts as known.
- A patch release that adds a dependency adds 10 points.
- Unpacked size over 5 times the previous, and over 1,000,000 bytes larger, adds 10 points.
- The 10-point signs count only for a version published in the last 365 days. A hostile release seldom stays up that long.
- The data comes from the packument that the registry client already reads.
- The cache keeps a digest of install scripts, never their text.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Block an added install script | Stops the most common attack | Native packages add build scripts in good faith | A warn asks for review |
| Compare with the release before by date | Follows publish order | A backport on an old line compares with an unrelated major | Semver order keeps a line together |
| Warn on any first-time publisher | Catches handovers | 17 of 594 pairs, mostly maintainers who were new to the package | Noise hides real risk |
| Read tarballs for every release pair | Sees file changes | Downloads 2 tarballs per version | The capability diff roadmap feature owns file contents |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Adds the `release-behaviour` check. The registry cache keeps 4 release fields per version. |

## Consequences

**Positive:**
- An added install script warns.
- A handover that adds a patch dependency sums to 20 points and warns.

**Negative:**
- The registry cache grows by 4 small fields per version.

**Change during the build:**
- A live scan of 553 versions found 31 weak signs. 28 sat on releases over 365 days old.
- With maintenance signs, 10 old versions reached 20 points and warned. The agent added the 365-day window, and those warns fell to 0.

**Risks:**
- Maintainers who join a package and trusted publishing add weak signs often (R-058).

## Related ADRs

- ADR-0015 - registry identity shares its registry client
- ADR-0019 - weak signs never warn alone
