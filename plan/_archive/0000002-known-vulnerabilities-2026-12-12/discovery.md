---
title: "Discovery - 0000002-known-vulnerabilities"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000002-known-vulnerabilities

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/0000001-scan-skeleton-2026-12-12/ exists and src/scanner/ holds code` |
| Git pre-flight | `branch claude/festive-pasteur-kpkwfl reset to origin/main 0c4d746 after PR #1 merged` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.1.0`. `docs/about.md` does not exist.
- Prior features (`plan/_archive/`): 0000001-scan-skeleton, 2026-12-12, CLI that lists repos, parses npm lockfiles, and writes decisions.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0003 (scanner owns reports, `schemaVersion` 1), ADR-0004 (check plug-in `{ id, run }` and the decision rule).
- Component map: one component, `scanner`, owns the scan report files.
- Baseline: clean-clone `npm test`, 83 passed, 0 failed.
- Backlog: 0000013 (lockfile v1), 0000015 (report file mode), 0000017 (lockfile body cap). None serves this row.
- Network: `api.osv.dev` answers after the environment allowlist change on 2026-12-12.
- OSV API: `POST /v1/querybatch` returns vuln ids per query, with `next_page_token` paging. `GET /v1/vulns/{id}` returns the full record.
