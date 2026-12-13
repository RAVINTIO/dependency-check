---
title: "Acceptance Evidence - 0000035-npm-lockfile-forms"
summary: "Checks, coverage, security, and execution evidence for npm 6, shrinkwrap, and Yarn 1 lockfiles."
---
# Acceptance Evidence - 0000035-npm-lockfile-forms

**Outcome:** accepted. 6 brief criteria verified live, and 1 requirement criterion not-verifiable live with test cover. The security review holds no open critical or high finding.

## Checks

| Check | Result |
|-------|--------|
| Library audit | pass. The scanner has no dependencies. |
| Semantic coverage | pass. 4 of 4 requirements and 12 of 12 criteria map to named tests. |
| Lint and typecheck | The stack declares neither. Every module loads in the test run. |
| Test, clean clone | 1281 passed, 0 failed |
| Baseline | No new failures against the 1226-test baseline |
| Archetype gates | None installed |
| Build | Not applicable |
| Self-corrections in P3 | 0 |

## Coverage

| Criterion | Test |
|-----------|------|
| REQ-064 AC-1, AC-2, AC-3 | `src/scanner/test/ecosystems.test.mjs:71`, `src/scanner/test/lockfile-search.test.mjs:76`, `src/scanner/test/ecosystems.test.mjs:76` |
| REQ-065 AC-1, AC-2, AC-3 | `src/scanner/test/lockfile-v1.test.mjs:30`, `src/scanner/test/lockfile-v1.test.mjs:82`, `src/scanner/test/lockfile-v1.test.mjs:114` |
| REQ-066 AC-1, AC-2, AC-3 | `src/scanner/test/yarn-lock.test.mjs:41`, `src/scanner/test/yarn-lock.test.mjs:112`, `src/scanner/test/yarn-lock.test.mjs:159` |
| REQ-067 AC-1, AC-2, AC-3 | `src/scanner/test/scan.test.mjs:1849`, `src/scanner/test/scan.test.mjs:1879`, `src/scanner/test/scan.test.mjs:1912` |
| NFR-070 speed | `src/scanner/test/yarn-lock.test.mjs:149` |
| Review fixes | `src/scanner/test/yarn-lock.test.mjs:166`, `src/scanner/test/lockfile-v1.test.mjs:136` |

## Security

- Overall risk: low. No critical or high finding.
- S-001 and S-002 mitigated: crafted yarn keys can no longer mark a runtime package dev or hide a package.
- S-003 mitigated: a sha1 integrity comes only from an HTTP tarball URL, and only when no copy has an integrity line.
- S-007 accepted: a missing manifest gives full advisory weight, and the note names the gap.

## Execution evidence

- A live scan of the real `yarnpkg/yarn` lockfile read 1061 packages, 91 direct and 812 dev. No sha1 hash mismatched the registry.
- A live scan of the real npm 6 lockfile of `npm/cli`, saved as `npm-shrinkwrap.json`, read 834 packages, 132 direct.
- A `yarn.lock` with no `package.json` scanned with a note and exited 0. A Yarn 2+ lockfile exited 4 with its reason.
- Not-verifiable: REQ-067 AC-3. The session proxy refuses GitHub repo reads, so no live contents call ran.

## Search evidence

- No check reported a missing program.

## Docs edit pass

- Changed docs: 8. A subagent edited 3 of them in 1 cycle, and corrected two claims against the code.
- The final `prose-check.mjs` run exited 0.
