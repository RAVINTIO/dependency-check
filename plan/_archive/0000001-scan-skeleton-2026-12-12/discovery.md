---
title: "Discovery - 0000001-scan-skeleton"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000001-scan-skeleton

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `greenfield` |
| Detection signal | `src/ holds only README.md, no plan/_archive/, no docs/about.md` |
| Git pre-flight | `branch claude/festive-pasteur-kpkwfl, contains origin/main 17adb2f, first roadmap feature` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Greenfield

- Repo instructions (`ravintio-overrides/instructions/`): None
- Version baseline: `0.1.0`
- Product id: `dependency-check`, derived from the repo name. The `gate-write` hook blocks `product.yml` until the design exists, so P0 writes it after design confirmation.
- Baseline: no suite yet. `baselineCommand: "true"` until P2 adds a suite.
- Backlog: no entries.
- Network: the session allows `api.github.com` and `registry.npmjs.org`. Later check hosts are not on the allowlist.
