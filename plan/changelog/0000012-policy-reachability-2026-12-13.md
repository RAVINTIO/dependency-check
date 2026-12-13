# Changelog (0000012-policy-reachability, 13 Dec 2026)

**Feature:** Policy and reachability
**Version:** 0.13.0
**PR:** [#18](https://github.com/RAVINTIO/dependency-check/pull/18). The north-star skill sets the link in its post-merge commit

## What changed

- The scan reads which packages the repo code imports. A local scan walks the folder, and a GitHub scan reads the default branch archive.
- The token goes to the GitHub API only. The archive redirect gets no token.
- Each scanned repo entry holds `importScan`. The data contract moves to 1.4.0.
- The `unused-dependency` check adds 10 points to a direct runtime dependency that nothing imports.
- An advisory warn on a dev-only package carries half its points. Blocks stay.
- `--allow-package NAME` or `NAME@VERSION` makes a package decide `allow` unless a finding blocks.
- `--no-imports` turns the source read off.
- A policy check reference holds the rules. ADR-0024 records them.

## Why

North star areas 2 and 7 ask for reachability, an approved list, and unused-dependency flags. OSV npm records name no vulnerable function, so the scanner judges reachability by package. The scan already scores every transitive entry.

## Deviations

- Function-level reachability stays out of scope. No npm data source names the vulnerable function.
- A read with 0 source files counts as skipped. Otherwise a lockfile-only folder flagged every runtime dependency.
- The review found a quadratic import pattern and 3 missed import forms. Linear patterns and shebang bin scripts fix them.
- Five older call-count assertions gain 1 archive request per GitHub repo.

## Validation results

- Clean-clone `npm test`: 1183 passed, 0 failed.
- A live scan of express 4.21.2 found all 31 runtime dependencies imported. Decisions moved from allow 325, warn 46 to allow 327, warn 44.
- Security review: 0 critical, 0 high. 1 medium, mitigated.
- `not-verifiable` live: the GitHub archive read, as the session proxy refuses repo access.

## Skipped phases

None
