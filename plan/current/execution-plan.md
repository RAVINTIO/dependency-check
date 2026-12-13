# Execution Plan - ecosystem-adapters

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000034-ecosystem-adapters
**Version:** 0.14.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-060-ecosystem-seam.md](requirements/req-060-ecosystem-seam.md) | Adapter registry, the npm adapter, and the check ecosystem filter |
| [req-061-lockfile-search.md](requirements/req-061-lockfile-search.md) | Find and scan every lockfile in a repo, and list each in the report |
| [req-062-workspace-direct.md](requirements/req-062-workspace-direct.md) | Workspace folder dependencies read as direct |
| [req-063-fail-closed-gate.md](requirements/req-063-fail-closed-gate.md) | Exit 4 for an unread lockfile, and `--allow-skips` |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-065 | Performance | Calls | 1 tree call per GitHub repo, plus 1 contents call per lockfile | Test counts fake fetch calls |
| NFR-066 | Security | Bounds | At most 100 lockfiles per repo and 200,000 walk entries per folder | Tests with oversized input |
| NFR-067 | Reliability | Stability | An npm repo with one root lockfile keeps the 0.13.0 decisions and scores | The existing suite passes |
| NFR-068 | Security | Token safety | The token reaches the API host only | Test inspects request hosts |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/git/trees/{ref}?recursive=1 | Every file path on the default branch (consumed) | Lockfile search |
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path} | One lockfile, raw media type (consumed) | Lockfile search |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. The change is additive, to 1.5.0:

- Repo entries gain `lockfiles`.
- Packages gain `ecosystem` and `lockfile`.
- The summary gains `unreadLockfiles`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| repo entry | scanner | fullName, status, lockfiles, packages | one per repo |
| lockfile entry | scanner | path, ecosystem, status, reason | many per repo entry |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API: repos, trees, lockfiles, archives]
    CLI -->|HTTPS POST and GET| OSV[OSV API]
    CLI -->|HTTPS GET| NPM[npm registry and other feeds]
    CLI -->|read| SRC[local folder]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| `fetchLockfile` takes a path | `src/scanner/test/github.test.mjs` fetchLockfile cases | U3 |
| GitHub scans send a tree call | `src/scanner/test/scan.test.mjs`, `cli.test.mjs`, `policy.test.mjs`, and `kev.test.mjs` through `fixtures/cli/fake-github.mjs` routes and call counts | U4 |
| Repo entries gain `lockfiles` | `src/scanner/test/scan.test.mjs` skipped entry shapes at lines 158, 604, and 671 | U4 |
| The summary gains `unreadLockfiles` | `src/scanner/test/report.test.mjs` summary assertions | U4 |
| Skip-only runs exit 4 | `src/scanner/test/cli.test.mjs` exit 0 cases at lines 86, 212, 369, and 747 | U4 |
| Packages gain `ecosystem` | `src/scanner/test/lockfile.test.mjs` deep package shapes | U1 |
| Workspace entries add direct names | `src/scanner/test/lockfile.test.mjs` and `unused-dependency.test.mjs` `rootDependencies` cases | U2 |
| New test files | `ecosystems.test.mjs` and `lockfile-search.test.mjs`. The root `npm test` glob `src/scanner/test/**/*.test.mjs` picks them up | U1, U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/ecosystems.mjs | new | U1 |
| src/scanner/lib/score.mjs | a134a23 | U1 |
| src/scanner/lib/checks/*.mjs | 45068fc | U1 |
| src/scanner/lib/lockfile.mjs | 45068fc | U2 |
| src/scanner/lib/lockfile-search.mjs | new | U3 |
| src/scanner/lib/github.mjs | eec0aa3 | U3 |
| src/scanner/lib/scan.mjs | 45068fc | U4 |
| src/scanner/lib/report.mjs | 45068fc | U4 |
| src/scanner/lib/sbom.mjs | 519eefd | U4 |
| src/scanner/bin/dependency-check.mjs | 45068fc | U4 |
| src/scanner/test/fixtures/cli/fake-github.mjs | 45068fc | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/ecosystems.mjs, src/scanner/lib/score.mjs, src/scanner/lib/checks/*.mjs, src/scanner/test/ecosystems.test.mjs, src/scanner/test/score.test.mjs | 1 | | none |
| U2 | none | src/scanner/lib/lockfile.mjs, src/scanner/test/lockfile.test.mjs | 1 | | none |
| U3 | none | src/scanner/lib/lockfile-search.mjs, src/scanner/lib/github.mjs, src/scanner/test/lockfile-search.test.mjs, src/scanner/test/github.test.mjs | 1 | | none |
| U4 | U1, U2, U3 | src/scanner/lib/scan.mjs, src/scanner/lib/report.mjs, src/scanner/lib/sbom.mjs, src/scanner/bin/dependency-check.mjs, src/scanner/test/fixtures/cli/fake-github.mjs, src/scanner/test/scan.test.mjs, src/scanner/test/cli.test.mjs, src/scanner/test/report.test.mjs | 2 | Wires U1 to U3 into the scan | none |
| U5 living docs | U4 | docs/usage.md, docs/architecture-overview.md, docs/checks.md, README.md, src/scanner/component.yml, src/scanner/docs/data-contract.md | 3 | Documents the wired scan | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-022 | Most monorepos hold fewer than 100 lockfiles | The extra lockfiles record a skip, and the run exits 4 |
| A-023 | One repo-wide import read serves every lockfile in the repo | A dependency imported only in another folder reads as used |

## Open Questions

None.
