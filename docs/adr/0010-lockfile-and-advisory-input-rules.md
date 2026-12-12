---
title: "ADR 0010: Lockfile and advisory input rules from bug hunt round 1"
summary: "Bug hunt round 1 rules for duplicate lockfile entries, odd lockfiles, 0.0.x breaking fixes, and the KEV flag."
status: "accepted"
component: "scanner"
version: "0.3.0"
---
# ADR-0010 - Lockfile and advisory input rules from bug hunt round 1

**Feature:** 0000024-bug-hunt-round-1
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-12T09:34:43Z

## Context

Bug hunt round 1 found that the parser keeps one entry per lockfile path, while the data contract says one entry per package version. It also found that npm's caret rule treats a `0.0.x` patch bump as breaking, while ADR-0007 does not.

The round found two more gaps. A directory at the lockfile path ended a local scan. `kev` read null for a repo with no CVE, even when the scan had a KEV client.

## Decision

- Entries with the same name and version merge into one, with the lowest depth.
- A merged entry is direct if any copy is direct, and dev only if every copy is dev.
- A lockfile with a wrong shape or a non-string name or version skips its repo with a reason. The reason quotes at most 80 characters, with control characters replaced.
- A local scan checks the lockfile's type and size before it reads the file. A GitHub fetch stops at the size limit.
- A fix counts as breaking when the patch rises under `0.0`, as well as the ADR-0007 cases.
- `kev` is false when the repo holds no CVE and the scan has a KEV client. It stays null when KEV data failed or no client exists.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep one entry per path | Shows every install location | Repeats findings and inflates decision counts | The data contract says one entry per package version |
| Skip bad entries and keep the rest | Scans more of an odd file | Hides a package from the review | A safety tool must not miss a package in silence |
| Keep ADR-0007 for `0.0.x` | No change | Misses a caret-breaking upgrade | npm treats it as breaking |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Parser and check fixes. Decision counts can fall where a lockfile held duplicates. |

## Consequences

**Positive:**
- The report lists each installed package version once. An odd lockfile skips one repo instead of ending the scan.

**Negative:**
- The report gives one depth per package version and omits the other install locations.

**Risks:**
- A tool that counted report entries per path now sees fewer entries.

## Related ADRs

- ADR-0007 - amends the breaking fix rule
- ADR-0003 - clarifies the data contract
