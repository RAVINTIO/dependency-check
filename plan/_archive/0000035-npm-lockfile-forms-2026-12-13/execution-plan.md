# Execution Plan - npm-lockfile-forms

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000035-npm-lockfile-forms
**Version:** 0.15.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-064-shrinkwrap.md](requirements/req-064-shrinkwrap.md) | The npm adapter reads shrinkwrap and yarn names |
| [req-065-npm-v1.md](requirements/req-065-npm-v1.md) | npm 6 lockfiles parse from their nested tree |
| [req-066-yarn-classic.md](requirements/req-066-yarn-classic.md) | Classic `yarn.lock` files parse, with dev flags by reachability |
| [req-067-manifest-note.md](requirements/req-067-manifest-note.md) | The companion `package.json` read and the lockfile note |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-069 | Performance | Calls | At most 1 extra contents call per npm 6 or yarn lockfile | Test counts fake fetch calls |
| NFR-070 | Performance | Speed | A 5000-entry `yarn.lock` parses in under 1 second | Test times a generated lockfile |
| NFR-071 | Reliability | Stability | A v2 or v3 `package-lock.json` keeps its 0.14.0 packages and flags | The existing suite passes |
| NFR-072 | Security | Fail closed | A missing manifest never marks a package dev | Test reads a yarn lockfile with no manifest |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path} | One lockfile or `package.json`, raw media type (consumed) | Manifest read |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. The change is additive, to 1.6.0:

- Lockfile entries gain an optional `note`.

| Entity | Owner Component | Key Fields | Relationships |
|--------|----------------|------------|--------------|
| lockfile entry | scanner | path, ecosystem, status, reason, note | many per repo entry |

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API: trees, lockfiles, manifests]
    CLI -->|HTTPS POST and GET| OSV[OSV API]
    CLI -->|HTTPS GET| NPM[npm registry and other feeds]
    CLI -->|read| SRC[local folder]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| The npm adapter lists three names | `src/scanner/test/ecosystems.test.mjs:18` expects no adapter for `yarn.lock`, and `:24` expects one name | U1 |
| Version 1 lockfiles parse | `src/scanner/test/lockfile.test.mjs:103` expects version 1 to fail | U2 |
| The parse takes a manifest | none found. `parseLockfile(text)` keeps its one-argument form | U2 |
| GitHub scans read `package.json` | `src/scanner/test/fixtures/cli/fake-github.mjs` contents route serves any mapped path. none found for call counts, as no existing fixture holds a v1 or yarn lockfile | U4 |
| Lockfile entries gain `note` | none found. The field is optional and absent for v2 and v3 | U4 |
| Each search skip covers 3 lockfile names | `src/scanner/test/scan.test.mjs` truncated-tree and failed-tree cases, which counted 1 skip. P2 found them after the scan missed them | U4 |
| New test files | `manifest.test.mjs`, `lockfile-v1.test.mjs`, and `yarn-lock.test.mjs`. The root `npm test` glob `src/scanner/test/**/*.test.mjs` picks them up | U1, U2, U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/ecosystems.mjs | 07484fc | U1 |
| src/scanner/lib/manifest.mjs | new | U1 |
| src/scanner/lib/lockfile.mjs | 07484fc | U2 |
| src/scanner/lib/lockfile-v1.mjs | new | U2 |
| src/scanner/lib/yarn-lock.mjs | new | U3 |
| src/scanner/lib/scan.mjs | 07484fc | U4 |
| src/scanner/lib/report.mjs | 07484fc | U4 |
| src/scanner/lib/github.mjs | 07484fc | U4 |
| src/scanner/test/fixtures/cli/fake-github.mjs | 07484fc | U4 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/manifest.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/manifest.test.mjs, src/scanner/test/ecosystems.test.mjs | 1 | | none |
| U2 | none | src/scanner/lib/lockfile-v1.mjs, src/scanner/lib/lockfile.mjs, src/scanner/test/lockfile-v1.test.mjs, src/scanner/test/lockfile.test.mjs | 1 | | none |
| U3 | none | src/scanner/lib/yarn-lock.mjs, src/scanner/test/yarn-lock.test.mjs | 1 | | none |
| U4 | U1, U2, U3 | src/scanner/lib/scan.mjs, src/scanner/lib/report.mjs, src/scanner/lib/github.mjs, src/scanner/test/fixtures/cli/fake-github.mjs, src/scanner/test/scan.test.mjs, src/scanner/test/report.test.mjs | 2 | Wires U1 to U3 into the scan | none |
| U5 living docs | U4 | docs/usage.md, docs/architecture-overview.md, docs/policy-checks.md, README.md, src/scanner/component.yml, src/scanner/docs/data-contract.md | 3 | Documents the wired scan | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-024 | Real npm 6 lockfiles record a plain version for registry entries | The lockfile reads as unread, and the run exits 4 |
| A-025 | The `package.json` beside a lockfile is the one that produced it | Direct and dev flags follow the wrong manifest |

## Open Questions

None.
