---
title: "ADR 0021: Capability diff rules"
summary: "How the scanner compares the capabilities and code size of each recent release with its previous release."
status: "proposed"
component: "scanner"
version: "0.10.0"
---
# ADR-0021 - Capability diff rules

**Feature:** 0000009-capability-diff
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-13T03:01:45Z

## Context

The north star asks the scanner to flag added network, filesystem, child process, or eval use, added obfuscation, and oversized patch releases. Hijacked releases often add an obfuscated loader that runs a command. A sample of 112 release pairs from 30 popular packages added no capability.

## Decision

- Text patterns find each capability in `.js`, `.cjs`, and `.mjs` files. The scanner keeps zero dependencies, so it parses no JavaScript.
- The check compares a release under 365 days old with its previous release, as ADR-0020 defines it.
- Added obfuscation warns with 40 points. Added child process use or dynamic code warns with 20 points.
- Added network use adds 10 points. Added filesystem use adds 5 points.
- A patch release whose code grows by over half and by over 100,000 bytes adds 10 points.
- The tarball client caches a summary per tarball, so source diff and this check share each download.
- A `--no-capability-diff` flag stops the downloads.
- The last copy of a duplicate tar entry counts, as npm installs that copy.
- If the previous release holds a code file over the 5 MB scan cap, no capability finding fires.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Parse JavaScript with a library | Fewer misses | Breaks ADR-0002 | Text patterns caught every case in the sample |
| Compare every release at any age | Wider cover | 2 downloads per version on large scans | An old release has had a year of public review |
| Warn on any added capability | Simple rule | HTTP clients add network use in good faith | Network and filesystem use add weight only |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Adds the capability scan, the `capability-diff` check, and the flag. The tarball cache keeps a summary per tarball. |

## Consequences

**Positive:**
- An added obfuscated loader warns.
- Source diff and capability diff share each download.

**Negative:**
- A scan downloads 2 tarballs per recent release, unless the flag stops it.

**Risks:**
- Text patterns can miss hidden use (R-066).

## Related ADRs

- ADR-0018 - the tarball reader and its caps
- ADR-0020 - the previous release and the 365-day window
