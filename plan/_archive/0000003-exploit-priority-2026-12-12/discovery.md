---
title: "Discovery - 0000003-exploit-priority"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000003-exploit-priority

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `plan/_archive/0000002-known-vulnerabilities-2026-12-12/ exists and src/scanner/ holds code` |
| Git pre-flight | `branch claude/festive-pasteur-kpkwfl reset to origin/main b0b47e1 after PR #2 merged` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.2.0`. `docs/about.md` does not exist.
- Prior features (`plan/_archive/`):
  - 0000001-scan-skeleton: repo discovery, lockfile parsing, scoring, and reports.
  - 0000002-known-vulnerabilities: the OSV client and the `known-vulnerability` check with an `advisory` object.
- Constraining ADRs: ADR-0002 (zero dependencies), ADR-0004 (check plug-ins), ADR-0005 (OSV policy), ADR-0006 (advisory object).
- Component map: one component, `scanner`, owns the scan report files.
- Baseline: clean-clone `npm test`, 143 passed, 0 failed.
- Backlog: 0000021 (OSV record fetch limit) serves this row. 0000013, 0000015, and 0000017 do not.
- Network: `api.first.org` answers after the environment allowlist change on 2026-12-12. The proxy refuses `www.cisa.gov`.
- EPSS API: `GET https://api.first.org/data/v1/epss?cve={list}` takes a comma list and returns `epss` and `percentile` as strings, 100 rows per page.
- KEV catalogue: CISA publishes it on GitHub at `cisagov/kev-data`. The raw JSON file is about 1.9 MB and holds 1,826 entries with `cveID` and `knownRansomwareCampaignUse`.
- OSV records carry CVE ids as the record id or in `aliases`.
