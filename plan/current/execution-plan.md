# Execution Plan - source-diff

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000033-source-diff
**Version:** 0.7.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-037-tarball-reader.md](requirements/req-037-tarball-reader.md) | Download, check, and list each tarball once per run |
| [req-038-source-tree.md](requirements/req-038-source-tree.md) | List the source paths at a commit once per run |
| [req-039-source-diff-rules.md](requirements/req-039-source-diff-rules.md) | Find the package folder and flag injected files |
| [req-040-source-diff-wiring.md](requirements/req-040-source-diff-wiring.md) | Add the commit, the folder, the check, and the flag |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-037 | Performance | Call count | 1 tarball and 1 tree call per verified version and commit, at most 4 tarballs at once | Test counts fake fetch calls |
| NFR-038 | Security | Size caps | 64 MB download and 256 MB unzipped | Test with oversized input |
| NFR-039 | Security | Token isolation | The token goes to the GitHub API only | Test inspects every request |
| NFR-040 | Security | Path safety | Tarball paths never touch the disk | Code review and a test with `../` paths |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://registry.npmjs.org/{name}/-/{file}-{version}.tgz | Package tarball (consumed) | Tarball reader |
| GET | https://api.github.com/repos/{owner}/{repo}/git/trees/{sha}?recursive=1 | Source paths at a commit (consumed) | Source tree |
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path}?ref={sha} | A package.json for the folder search (consumed) | Source tree |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. The schema stays unchanged. Findings gain the check id `source-diff`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| finding | scanner | checkId, severity, points, reason | one or more per package version |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API: repos, lockfiles, source trees]
    CLI -->|HTTPS POST and GET| OSV[OSV API]
    CLI -->|HTTPS GET| EPSS[FIRST EPSS API]
    CLI -->|HTTPS GET| KEV[CISA KEV file on GitHub]
    CLI -->|HTTPS GET| TOP[npm-high-impact file on GitHub]
    CLI -->|HTTPS GET| NPM[npm registry: metadata, attestations, tarballs]
    CLI -->|write| R[scan report files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Slim cache change: a `directory` field per version | `src/scanner/test/registry.test.mjs` slim cache tests | U4 |
| Verifier change: a `commit` field in the result | `src/scanner/test/sigstore.test.mjs` | U4 |
| Call change: none, as the fake packuments carry no provenance mark | `src/scanner/test/scan.test.mjs`, `src/scanner/test/cli.test.mjs` call counts | U4 |
| New test file | none found. `npm test` globs `src/scanner/test/**/*.test.mjs`. | U1, U2, U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/tarball.mjs | new | U1 |
| src/scanner/lib/body.mjs | 5d32de3 | U1 |
| src/scanner/lib/source-tree.mjs | new | U2 |
| src/scanner/lib/github.mjs | 5d32de3 | U2 |
| src/scanner/lib/checks/source-diff.mjs | new | U3 |
| src/scanner/lib/sigstore.mjs | 5d32de3 | U4 |
| src/scanner/lib/registry.mjs | 5d32de3 | U4 |
| src/scanner/lib/scan.mjs | 5d32de3 | U4 |
| src/scanner/bin/dependency-check.mjs | 5d32de3 | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/tarball.mjs, src/scanner/test/tarball.test.mjs, src/scanner/test/fixtures/tarball/ | 1 | none | none |
| U2 | none | src/scanner/lib/source-tree.mjs, src/scanner/test/source-tree.test.mjs | 1 | none | none |
| U3 | none | src/scanner/lib/checks/source-diff.mjs, src/scanner/test/source-diff.test.mjs | 1 | none | none |
| U4 | U1, U2, U3 | src/scanner/lib/sigstore.mjs, src/scanner/lib/registry.mjs, src/scanner/lib/scan.mjs, src/scanner/bin/dependency-check.mjs, their tests, and the CLI fakes | 2 | Wires the batch 1 modules into the scan | none |
| U5 living docs | U4 | docs/checks.md, docs/usage.md, docs/architecture-overview.md, docs/dependency-graph.md, docs/component-registry.md, README.md, src/scanner/component.yml | 3 | Documents the wired scan | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-014 | Build output sits in folders that the source never holds | A build that writes beside the source warns with 40 points |

## Open Questions

None.
