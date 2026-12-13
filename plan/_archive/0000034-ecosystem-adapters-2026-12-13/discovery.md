---
title: "Discovery - 0000034-ecosystem-adapters"
summary: "Raw discovery-pass findings: what the orchestrator knew before coaching began."
---
# Discovery - 0000034-ecosystem-adapters

> Created at the start of discovery (P0), before the first coaching question, in every adoption mode.
> Raw findings only. Decisions belong in `design.md`, the Q&A audit trail in `build-log.md`.
> Unreadable signal: say so, and coaching proceeds.

## Header (all modes)

| Field | Value |
|-------|-------|
| Adoption mode detected | `standard-iterative` |
| Detection signal | `the pack source sits beside plan/_archive/0000012-policy-reachability-2026-12-13` |
| Git pre-flight | `claude/festive-pasteur-kpkwfl starts at origin/main (PR #19) plus the north star, roadmap, and run-start commits` |
| Skills inbox | `empty` |
| Track | `full` |

## Mode Findings

### Standard Iterative

- Current version (`product.yml`): `0.13.0`. `docs/about.md` does not exist.
- Prior features: 18 shipped rows, from 0000001 to 0000012. The first north star reached `achieved` in PR #19.
- The human extended the north star to every major ecosystem. ADR-0025 splits it into 18 rows, and this row ships first.
- Constraining ADRs:
  - ADR-0002: zero dependencies
  - ADR-0013: report files use a temp file, a link, mode 0600, and never replace a file
  - ADR-0014: a transient lockfile open error fails the scan, so the gate never fails open
  - ADR-0024: the unused-dependency check reads the repo's source imports
- Component map: one component, `scanner`, owns the scan report and SBOM files.
- Baseline: clean-clone `npm test`, 1183 passed, 0 failed.
- Backlog:
  - 0000031 (an empty scan passes the gate) and 0000032 (workspace dependencies never direct) serve this row.
  - 0000013 (npm 6 lockfiles) and 0000030 (shrinkwrap) serve row 0000035.
- The npm ties sit in a few modules:
  - `lib/lockfile.mjs` parses `package-lock.json` versions 2 and 3 only.
  - `lib/scan.mjs` reads one lockfile per repo, at the root, through `fetchLockfile` or `readLocalLockfile`.
  - `lib/github.mjs` `fetchLockfile` calls the contents API on the fixed path `package-lock.json`.
  - `lib/osv.mjs` sends the fixed ecosystem `npm`.
- The finding model, scoring, decisions, reports, SBOM writer, and repo listing hold no npm assumption.
- `listRepos` keeps `defaultBranch` for each repo.
- GitHub lists a whole branch tree at `GET /repos/{owner}/{repo}/git/trees/{ref}?recursive=1`. The answer sets `truncated` when the tree passes the API limit.
- The session proxy refuses GitHub repo access, so no live tree probe can run.
- Exit codes today: 0 with no block, 1 with a block, 2 when an error stops the scan, and 3 at a GitHub rate limit. A scan that skips every repo exits 0.
- npm lockfile v2 and v3 list workspace folders as `packages` keys outside `node_modules`. Each workspace entry holds its own `dependencies` and `devDependencies`. The parser skips those entries today.
