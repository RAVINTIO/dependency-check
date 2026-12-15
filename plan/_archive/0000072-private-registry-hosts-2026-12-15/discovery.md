---
title: "Discovery - 0000072-private-registry-hosts"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000072-private-registry-hosts

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000071-resolved-tree-hashes-2026-12-15` |
| Git pre-flight | `the branch starts at origin/main (PR #59) plus the record commit` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version: `product.yml` reads `0.51.0`.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0061 (pub.dev data), ADR-0062 (hex.pm data), ADR-0064 (goal split).
- Baseline: clean-clone `npm test`, 1512 passed, 0 failed.
- Backlog: none open. This row comes from goal item 3.

### Registry sources

- A hosted `pubspec.lock` entry names its registry in `description.url`. The public value is `https://pub.dev` or the older `https://pub.dartlang.org`.
- A Hex entry in `mix.lock` names its repo in the seventh tuple field. The public repo is `hexpm`. An organisation repo reads `hexpm:{org}`.
- Both parsers leave `resolved` empty for a registry entry.
- `pub-info.mjs` and `hex-info.mjs` return not found for any record with a `resolved` value, so they send no request.
