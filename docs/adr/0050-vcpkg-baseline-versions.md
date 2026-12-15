---
title: "ADR 0050: vcpkg baseline versions"
summary: "How the scanner reads vcpkg port versions from the baseline file at the builtin-baseline commit."
status: "accepted"
component: "scanner"
version: "0.37.0"
---
# ADR-0050 - vcpkg baseline versions

**Feature:** 0000070-vcpkg-baseline-resolution
**Component:** scanner
**Decided by:** agent
**Date:** 2026-12-15T03:39:47Z

## Context

ADR-0045 gave a vcpkg port with no override or minimum a `baseline-` label. The `builtin-baseline` commit holds `versions/baseline.json`, which maps each port to a version. ADR-0047 added a remote reader for pinned Stackage snapshots.

## Decision

- The vcpkg adapter names `https://raw.githubusercontent.com/microsoft/vcpkg/{commit}/versions/baseline.json` when `builtin-baseline` holds 40 hex digits.
- The remote reader accepts a spec with no size or hash only for that URL form. The commit pins the content.
- A port reads `{baseline}`, or `{baseline}#{port-version}` when the port version is above 0, as vcpkg writes it.
- A failed read keeps each label, and the note names the cause. A port that the file does not list keeps its label, and the note counts it.

## Alternatives Considered

| Option | Weighed | Outcome |
|--------|---------|---------|
| Fetch each port's file under `versions/` | Exact history, but one fetch per port | Rejected |
| Read the baseline through the GitHub API with the token | Rate limits apply, and a local scan needs no token | Rejected |

## Consequences

- vcpkg ports gain versions in the report and SBOM.
- A vcpkg scan adds one fetch of about 190 KB per baseline commit.
