# ADR-0099: Young npm redirect block

**Status:** Accepted
**Date:** 2026-12-21
**Decided by:** agent

## Context

ADR-0088 blocks young single-maintainer npm packages that run an install script. `stonebrook-amber` (MAL-2026-21992) runs none. Its `index.js` sends phone-sized browser visitors to an outside scam page.

## Study

On 2026-12-21 a paced script read 7492 names from npm search. 396 were young and single-maintainer with a readable tarball. One had a `MAL-` record, and it matched no signal.

| Signal in the entry file | Matches | Catches `stonebrook-amber` |
|--------------------------|---------|----------------------------|
| `child_process` | 11 | no |
| network | 33 | no |
| line over 5000 characters | 9 | no |
| base64 blob of 400 or more characters | 3 | no |
| navigation alone | 1 | yes |
| navigation and an outside URL | 0 | yes |

## Options

1. Block on navigation and an outside URL in the entry file, behind the ADR-0088 gate.
2. Add a viewport or user-agent test to option 1.
3. Block on a Node-side signal such as network or `child_process`.

## Decision

Option 1. It matched 0 of 396 and catches the case. Option 2 also matched 0, but an attacker drops that test at no cost. Option 3 misses the case and matches up to 33 benign packages.

## Consequences

- The check reads one tarball for each gated package with no install script.
- A failed read gives an info finding, not a block.
- The study shows the false-positive rate only. One `MAL-` package cannot show the catch rate.

## Revision

Row 0000113 ran `redirect-sibling-study.mjs` on 2026-12-25 over the 44 packages of the `stonebrook-amber` account. The signal matched all 44, so the catch rate on that account is 44 of 44 within the gate. On that date 8 sat inside the version age gate and 36 sat past it. Backlog entry 0000114 weighs a block past that gate.

## Revision (version age gate)

Row 0000115 drops the version age test from the redirect block. A package under 30 days old with 1 maintainer now blocks at any version age.

- A first study with the package gate matched 14 of 818 benign packages. `redirectsPage` took a variable named `location`, as in `const location =`, for navigation.
- The pattern now needs `location.assign(`, `location.replace(`, `location.href =`, or `location =` on a global such as `window`. A `www.w3.org` XML namespace no longer counts as an outside URL.
- The rerun matched 1 of 819 packages, with 0 `MAL-` records. The match, `@temenosjs/better-auth`, has no `main`, so the production check does not block it. Backlog entry 0000116 tightens the rule.
- All 44 siblings still match. On 2026-12-25 the check blocks the 35 under 30 days old.

## Revision (literal target and exports)

Row 0000117 ties the signal to the navigation target. The target must be a quoted outside URL, or a plain name that the file declares with one. The check also reads up to 4 files of the root export.

- The 9 oldest siblings store the URL in a `const` and pass the name to `window.location.replace(`. The declared-name rule keeps them.
- On 2026-12-27 all 46 packages of the account match.
- The package gate study matched 0 of 829 young single-maintainer packages, with 11 `MAL-` records among them.
- `@temenosjs/better-auth` and `@plugmatica/ui-kit` no longer match.
- A redirect whose URL a function builds at run time passes with a warning. The rule trades that case for precision.
