# Changelog (0000002-known-vulnerabilities, 12 Dec 2026)

**Feature:** Known vulnerabilities
**Version:** 0.2.0
**PR:** [#2](https://github.com/RAVINTIO/dependency-check/pull/2). The north-star skill sets the link in its post-merge commit.

## What changed

- An OSV client in `src/scanner/lib/osv.mjs` that sends batch queries of up to 1,000 package versions. It follows page tokens up to 10 pages and caches each advisory record for the run.
- A `known-vulnerability` check that gives one finding per advisory. Malware blocks at 100 and `CRITICAL` blocks at 60. `HIGH` warns at 40 and `MODERATE` at 20. `LOW` is info at 5.
- Each advisory finding names the lowest fix version and carries an `advisory` object in the JSON report.
- An optional `prepare` step for checks, run once per repo before scoring.
- If OSV fails, each package version warns at 20 with the cause, and the scan finishes.
- An in-house version compare in `src/scanner/lib/semver.mjs`.
- Usage, architecture, dependency graph, registry, and data contract docs, and ADRs 0005 and 0006.

## Why

The north star names known vulnerabilities and malicious packages as the first check area after identity. OSV merges GitHub advisories, NVD aliases, and the malicious-packages feed behind one API with no key.

## Deviations

- The OSV client stops after 10 pages, keeps the requested record id, and drops aliases outside the id pattern. The P2 review found the gaps.
- A `MALICIOUS` severity label alone no longer blocks. Only a `MAL-` id or CWE-506 marks malware.
- The lowest fix reads `SEMVER` and `ECOSYSTEM` ranges only, so a commit hash can't count as a fix version.
- The CLI call count test now expects one more call, the OSV batch.
- `docs/usage.md` gained a proxy note after P3 found that Node.js `fetch` ignores `HTTPS_PROXY` by default.

## Validation results

- Clean-clone `npm test`: 143 passed, 0 failed.
- 8 acceptance criteria and NFR-006 verified by running the CLI against live OSV. 4 more rest on tests with reasons.
- Security review: 0 critical, 0 high. Two medium findings fixed. Backlog 0000021 holds one accepted low finding.

## Skipped phases

None.
