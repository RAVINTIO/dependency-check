# ADR-0091: Security hardening from the code audit

**Status:** Accepted
**Date:** 2026-12-20
**Decided by:** agent

## Context

Six audit subagents reviewed the scanner for goal item 3. The ReDoS audit measured 649 ms for 40,000 characters of hostile sbt output. Local lockfile reads followed symbolic links out of the scan root. Several low gaps sat in URL building, redirects, the CLI log, and the read cache.

## Options

1. Skip symlinked lockfiles in the walk.
2. Keep them in the walk, and refuse them at open with `O_NOFOLLOW`.
3. Resolve each path with `realpath` and allow links inside the root.

## Decision

Option 2. The report lists the link as skipped with "is a symbolic link", so the user sees it and the exit code stays 4. Option 1 hid the file, and option 3 adds a race between the check and the open.

The other fixes:

- The sbt parser splits entries, ignores entries over 4096 characters, and uses an anchored regex.
- Yarn entry fields use a null-prototype map.
- Pubspec, cpp ports, Hex, NuGet, and repo archive URLs encode or validate each part.
- GitHub reads that carry a token refuse redirects. The CLI log passes through `redact`.
- The read cache streams a body and stores nothing past its entry cap.

## Consequences

- A self-link lockfile now reads "is a symbolic link" in place of "could not be opened (ELOOP)".
- The sbt parser no longer finds a jar in the middle of a classpath entry.
