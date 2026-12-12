---
title: "ADR 0003: The scanner owns the scan report files"
summary: "The scanner component alone writes the scan report files. Each run writes new timestamped files through a temporary file and a rename."
status: "proposed"
component: "scanner"
version: "0.1.0"
---
# ADR-0003 - The scanner owns the scan report files

**Feature:** 0000001-scan-skeleton
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-12T02:26:10Z

## Context

Each decision must be auditable. The scan needs a durable record of every check that fired. The skeleton has one component and no database.

## Decision

- The `scanner` component owns `{out}/scan-{timestamp}.json` and `{out}/scan-{timestamp}.md`.
- The JSON carries `schemaVersion: 1`. A breaking shape change raises the number.
- Each run writes new files through a temporary name and a rename. It never edits an old report.

## Alternatives Considered

| Alternative | Pros | Cons | Why Rejected |
|-------------|------|------|-------------|
| SQLite store | Queries across runs | Needs a native module or a dependency | Breaks ADR-0002 |
| One report file that each run overwrites | One fixed path | Loses the audit history | The north star asks for auditable decisions |
| stdout only | No files | No durable record | Same reason |

## Affected Components

| Component | Impact |
|-----------|--------|
| scanner | Owns and writes the report files |

## Consequences

**Positive:**
- Each run leaves a record that later runs don't change.

**Negative:**
- Comparing runs needs a later tool to read many files.

**Risks:**
- Reports pile up in the output folder. The owner prunes them.

## Related ADRs

- ADR-0002 - depends-on
