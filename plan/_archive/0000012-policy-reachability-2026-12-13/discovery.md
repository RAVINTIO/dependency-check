---
title: "Discovery - 0000012-policy-reachability"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000012-policy-reachability

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000011-licence-sbom-2026-12-13` |
| Git pre-flight | `feat/0000012-policy-reachability starts at origin/main (PR #17) plus its merge record` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.12.0`. `docs/about.md` does not exist.
- Prior features (`plan/_archive/`):
  - 0000001 to 0000003: repo discovery, lockfile parsing, scoring, reports, and the `known-vulnerability` check.
  - 0000024 to 0000028: 5 bug-hunt rounds that hardened every module.
  - 0000004 to 0000011 and 0000033: the registry, name, provenance, source, maintenance, release, capability, reputation, and licence checks, and the SBOM.
- Constraining ADRs:
  - ADR-0002: zero dependencies
  - ADR-0012: points stay in 0 to 100, so a check cannot subtract points
  - ADR-0013: report files use a temp file, a link, mode 0600, and never replace a file
  - ADR-0019: weak signs never warn alone
- Component map: one component, `scanner`, owns the scan report and SBOM files.
- Baseline: clean-clone `npm test`, 1121 passed, 0 failed.
- Backlog: open entries 0000013, 0000030, 0000031, 0000032. None covers policy or reachability.
- North star area 7 asks for an approved list, unused-dependency flags, and transitive scoring.
- Transitive scoring: the scan already scores every lockfile entry, direct or not, and the report keeps `direct`, `dev`, and `depth`.
- Reachability, area 2: OSV npm records carry no function data.
  - A lodash 4.17.15 query gave 5 advisories. Each `affected` entry held an empty `ecosystem_specific` and only `source` in `database_specific`.
  - So function-level reachability has no data source for npm. Package-level reachability can use the imports of the repo code and the `dev` flag.
- The lockfile marks each dev-only entry with `dev: true`. A dev-only package never ships with a production install.
- Checks get a per-repo `context` object from `prepareChecks` and `run`, so a source-import set can reach a check.
- `lib/tarball.mjs` holds a tar walker, a capped body reader, and a capped gunzip.
- GitHub serves a repo tarball at `GET /repos/{owner}/{repo}/tarball`, which redirects to `codeload.github.com`. The session proxy refuses repo access, so no live probe ran.
