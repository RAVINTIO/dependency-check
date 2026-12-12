---
title: "ADR 0010: Lockfile and advisory input rules from bug hunt round 1"
summary: "Duplicate package versions merge into one entry, odd lockfiles skip their repo with a safe reason, and a 0.0.x patch fix counts as breaking."
status: "proposed"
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

## Decision

- Entries with the same name and version merge into one, with the lowest depth.
- A merged entry is direct if any copy is direct, and dev only if every copy is dev.
- A lockfile with a wrong shape or a non-string name or version skips its repo with a reason. The reason quotes at most 80 characters, with control characters replaced.
- The scanner checks a lockfile's size and type before it reads the file.
- A fix counts as breaking when the patch rises under `0.0`, as well as the ADR-0007 cases.
- `kev` is false when the repo holds no CVE and the scan has a KEV client. It stays null when KEV data failed or no client exists.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| Keep one entry per path | Shows every install location | Doubles findings and decision counts | The data contract says one entry per package version |
| Skip bad entries and keep the rest | Scans more of an odd file | Hides a package from the review | A safety tool must not miss a package in silence |
| Keep ADR-0007 for `0.0.x` | No change | Misses a caret-breaking upgrade | npm treats it as breaking |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Parser and check fixes. Decision counts can fall where a lockfile held duplicates. |

## Consequences

**Positive:**
- The report matches what npm installs, and odd files never end the scan.

**Negative:**
- A report lists one path depth per package version, not every location.

**Risks:**
- A tool that counted per path sees fewer entries.

## Related ADRs

- ADR-0007 - amends the breaking fix rule
- ADR-0003 - clarifies the data contract
