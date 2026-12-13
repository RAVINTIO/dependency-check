---
title: "Discovery - 0000007-maintenance-health"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000007-maintenance-health

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `code in src/scanner/ and plan/_archive/0000033-source-diff-2026-12-12/` |
| Git pre-flight | `feat/0000007-maintenance-health starts at origin/main (PR #12) plus its merge record. The session works on `claude/festive-pasteur-kpkwfl`.` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.7.0`. `docs/about.md` does not exist.
- Prior features (`plan/_archive/`):
  - 0000001 to 0000003: repo discovery, lockfile parsing, scoring, reports, and the `known-vulnerability` check.
  - 0000024 to 0000028: 5 bug-hunt rounds that hardened every module.
  - 0000004 to 0000006 and 0000033: the `registry-identity`, `name-traps`, `build-provenance`, and `source-diff` checks.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0004 (check plug-ins), ADR-0011 (run-wide feed failure), ADR-0015 (registry identity).
- Component map: one component, `scanner`, owns the scan report files.
- Baseline: clean-clone `npm test`, 891 passed, 0 failed.
- Backlog: open entries 0000013, 0000030, 0000031, 0000032. None touches maintenance, so each stays open.
- The agent added `api.deps.dev` to the session's allowed hosts. It answers without a token.
- `GET /v3/projects/github.com%2F{owner}%2F{repo}` on deps.dev returns the OpenSSF Scorecard, with its date, overall score, and checks.
  - The `Maintained` check scores 0 with reason `project is archived` for an archived repo, such as left-pad.
  - It scores 0 with `0 commit(s) and 0 issue activity found in the last 90 days` for an idle repo.
  - An unknown project answers 404.
- Every sampled Scorecard carries the date 2026-08-24, so `Maintained` lags by months. rimraf released today and still scores 0.
- The npm packument holds a `deprecated` string per version and a `maintainers` array.
- A sample of 20 popular packages:
  - 6 have 1 maintainer, among them lodash, chalk, and glob.
  - 11 score 0 on `Maintained`. debug, commander, and rimraf among them released within 2 years.
  - 4 score below 3 overall, among them debug and commander.
  - left-pad and request carry a `deprecated` string. GitHub marks left-pad's repo as archived.
- deps.dev gives no issue or pull request response times.
