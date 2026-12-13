---
title: "Verification Report - 0000035-npm-lockfile-forms"
summary: "Each acceptance criterion checked by live CLI scans of real yarn, npm 6, and Yarn 2+ lockfiles, and by named tests."
---
# Verification Report - 0000035-npm-lockfile-forms

## What ran

- The agent fetched real lockfiles and their `package.json` files from public repos over `raw.githubusercontent.com`:
  - the `yarnpkg/yarn` Yarn 1 lockfile, with 1061 packages
  - the `npm/cli` v6.14.18 npm 6 lockfile, saved as `npm-shrinkwrap.json`, with 834 packages
  - the `facebook/react` Yarn 1 lockfile, a workspace root
  - the `yarnpkg/berry` Yarn 2+ lockfile
- The real CLI scanned each folder with `--path` against the live npm registry, OSV, and deps.dev.
- Each run had no GitHub token or AWS key in the environment, and no repo file changed.
- The session proxy refuses GitHub API repo reads, so no live contents call ran.

## Criteria

| Criterion | Method | Outcome | Evidence |
|-----------|--------|---------|----------|
| Brief AC-1 shrinkwrap and yarn found | CLI | verified | The npm 6 folder listed `npm-shrinkwrap.json` as scanned. The yarn folder listed `yarn.lock` as scanned. |
| Brief AC-2 npm 6 tree | CLI and parse probe | verified | 834 packages, 132 direct, matching the 132 names in `package.json`. 437 read dev, and 8 bundled entries read `inBundle`. |
| Brief AC-3 yarn entries | CLI and parse probe | verified | 1061 packages. 91 of 92 declared names read direct, as the 92nd is a `file:` folder entry. React aliases took their real names. |
| Brief AC-4 yarn dev reach | CLI | verified | 812 of 1061 yarn packages read dev. No package got a registry-identity block, so all 680 sha1-derived hashes matched the registry. |
| Brief AC-5 note | CLI | verified | A `yarn.lock` with no `package.json` scanned with the note `package.json not read: not found`, and exited 0. The React parse gave the workspace note and 0 dev packages. |
| Brief AC-6 Yarn 2+ reason | CLI | verified | The Berry folder exited 4 with reason `invalid lockfile: Yarn 2+ lockfile is not supported yet`. |
| REQ-067 AC-3 GitHub calls | Test | not-verifiable live | The proxy refuses GitHub repo reads. `src/scanner/test/scan.test.mjs` counts 1 tree call and 3 contents calls on a fake API. |

## Notes

- The yarn scan gave 25 blocks and the npm 6 scan 9. Each block is a critical OSV advisory on an old version, such as `cross-spawn` 5.1.0.
- No live scan found a lockfile it could not parse.

## Self-corrections

- None in P3. P2 logged 8 review fixes as `Rework:` lines.
