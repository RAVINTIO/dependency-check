# Changelog (0000053-yarn-workspace-manifests, 15 Dec 2026)

**Feature:** Yarn workspace member manifests
**Version:** 0.35.0
**PR:** [#42](https://github.com/RAVINTIO/dependency-check/pull/42). The north-star skill sets the link in its post-merge commit

## What changed

- A classic Yarn workspace root now reads each member `package.json` that its `workspaces` globs match.
- Member dependencies read direct, and member dev dependencies read dev. Member names give no record.
- Any unread member, no match, or over 500 matches keeps the old note and flags.
- `docs/lockfile-forms.md` lists both notes. ADR-0048 records the design. Backlog entry 0000053 leaves the backlog.

## Why

A Yarn workspace root left every package without a dev flag, so dev-only advisories took full weight.

## Deviations

None.

## Validation results

- Clean-clone `npm test`: 1440 passed, 0 failed.
- A CLI scan of a two-member workspace read both manifests and set direct and dev flags.
- Security review: overall low, with no critical or high finding.
- `not-verifiable`: a GitHub-mode scan, as the session proxy refuses GitHub repo reads.

## Skipped phases

None
