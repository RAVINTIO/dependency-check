# Changelog (0000004-registry-identity, 12 Dec 2026)

**Feature:** Registry identity
**Version:** 0.4.0
**PR:** [#9](https://github.com/RAVINTIO/dependency-check/pull/9). The north-star skill sets the link in its post-merge commit.

## What changed

- An npm registry client fetches each package name once per run, with at most 8 calls at once and a 30-second timeout.
- The `registry-identity` check blocks a missing package or version, a hash that differs, and a tarball URL that names another package.
- Two lockfile copies of one version with different hashes or URLs block with 100 points.
- A version under 7 days old, a package under 30 days old, or a plain HTTP tarball URL warns with 20 points.
- Git, `file:`, `link:`, bundled, private-host, and no-URL entries send no registry call and get an info finding.
- A scoped name that the registry lacks gets an info finding, as it may be private.
- After a registry outage, names fetched earlier keep their answers, and no further call goes out.
- README, usage, architecture docs, component manifest, and ADR-0015.

## Why

The north star asks whether each dependency is the real package. A forged lockfile entry, a removed malware version, and a package only days old all passed the scanner before this row.

## Deviations

- The P2 review found 7 gaps. Each now has a test and a fix.
  - A forged nested copy of a version hid behind a genuine copy.
  - A registry outage dropped answers fetched earlier.
  - An entry with no URL sent its name to the public registry.
  - A trailing-dot host, a scoped 404, a full packument cache, and percent codes in the tarball path.
- An entry with no `resolved` URL skips, so the design's "checked by name" rule changed.
- Five earlier test expectations changed, because default scans call the registry. The test fakes gained a registry.
- The usage doc word limit rose from 1200 to 1300.
- U1 and U2 ran in subagents, so their test and fix commits landed after GREEN.

## Validation results

- Clean-clone `npm test`: 676 passed, 0 failed.
- 12 acceptance criteria verified with the CLI against the live npm registry and named tests.
- Security review: 0 critical. 2 high, both mitigated. One low finding stays accepted: a scoped name the registry lacks gets info.

## Skipped phases

None.
