# Changelog (0000034-ecosystem-adapters, 13 Dec 2026)

**Feature:** Ecosystem adapters and lockfile search
**Version:** 0.14.0
**PR:** [#20](https://github.com/RAVINTIO/dependency-check/pull/20). The north-star skill sets the link in its post-merge commit

## What changed

- An adapter registry in `src/scanner/lib/ecosystems.mjs` maps each lockfile name to its parser. npm is the only adapter so far.
- Each check lists the ecosystems it serves. The scorer skips a check for any other ecosystem.
- The scan finds every `package-lock.json` in a repo or folder, up to 100, shallowest first. It skips `node_modules`, `.git`, and links.
- A GitHub repo costs one recursive tree call, then one contents call per lockfile.
- Workspace dependencies now read as direct, per lockfile.
- The report lists each lockfile with its status. Each package names its lockfile and ecosystem.
- The CLI exits 4 when a found lockfile goes unread or no lockfile scans. `--allow-skips` turns that into exit 0 with a note.
- ADR-0025 splits the ecosystem roadmap. ADR-0026 records the adapter and search rules. The data contract moves to 1.5.0.

## Why

The north star now covers every major ecosystem. The adapter seam lets each later feature add a lockfile parser without changing the checks. A monorepo lockfile outside the root used to go unscanned, and the gate passed it in silence.

## Deviations

- Exit 3 already meant a rate limit, so the unread-lockfile exit code is 4.
- A truncated GitHub tree scans the lockfiles it lists and records `**/package-lock.json` as unread, instead of the root only.
- The P2 review found 4 defects. Each now has a test and a fix.
  - A rate limit mid-repo dropped that repo's scanned lockfiles from the partial report.
  - A hoisted copy read as direct when the declaring workspace held its own copy.
  - A `file:` target outside the repo counted as a workspace.
  - A tree 404 read as no lockfile, and a branch slash went out encoded.

## Validation results

- Clean-clone `npm test`: 1226 passed, 0 failed.
- A live scan of a scratch monorepo scanned 2 lockfiles and named 1 broken one. Gate runs exited 4, 4, and 0 with `--allow-skips`.
- Security review: overall low, with no critical or high finding.
- `not-verifiable`: a live GitHub tree call, as the session proxy refuses GitHub repo reads.

## Skipped phases

None
