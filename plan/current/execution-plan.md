# Execution Plan - pnpm-11-lockfile

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000054-pnpm-11-lockfile
**Version:** 0.17.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-068-yaml-subset.md](requirements/req-068-yaml-subset.md) | A YAML subset reader with refusals by line |
| [req-069-pnpm-lock.md](requirements/req-069-pnpm-lock.md) | `pnpm-lock.yaml` versions 5.x, 6.x, and 9.x parse, with flags from importers |
| [req-070-yarn-berry.md](requirements/req-070-yarn-berry.md) | Yarn 2+ `yarn.lock` files parse through the classic graph rules |
| [req-071-berry-hash.md](requirements/req-071-berry-hash.md) | A Yarn 2+ package gets info findings for its hash and registry identity |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-073 | Performance | Calls | No extra contents call for `pnpm-lock.yaml`. At most 1 for a Yarn 2+ `yarn.lock` | Test counts fake fetch calls |
| NFR-074 | Performance | Speed | A generated 5000-package `pnpm-lock.yaml` parses in under 1 second | Test times the parse |
| NFR-075 | Reliability | Stability | Every 0.16.0 lockfile form keeps its packages and flags | The existing suite passes |
| NFR-076 | Security | Fail closed | YAML outside the subset never yields a partial package list | Test reads an anchor and expects an error |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path} | One lockfile or `package.json`, raw media type (consumed) | Manifest read |

## Data Model Summary

The full schema is in `src/scanner/docs/data-contract.md`. No report field changes, so the contract stays at 1.6.0. Yarn 2+ packages carry a resolution text in the internal `resolved` field, which the report never prints.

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
| The npm adapter lists `pnpm-lock.yaml` | `src/scanner/test/ecosystems.test.mjs:18` expects no adapter for it, and `:24` expects three names | U2 |
| The search lists 4 names | `src/scanner/test/lockfile-search.test.mjs:81` expects three found names | U2 |
| Each search skip covers 4 lockfile names | `src/scanner/test/scan.test.mjs:1765` to `:1770` and `:1795` expect 3 skips | U2 |
| A `__metadata` lockfile parses | `src/scanner/test/yarn-lock.test.mjs:160` to `:162` expect `BERRY_REASON`. `src/scanner/test/scan.test.mjs:1905` to `:1909` expect an unread Berry lockfile | U3 |
| `unhashedSource` names Yarn 2+ | `src/scanner/test/registry-identity.test.mjs:185` builds the skip reason from the source name, so it holds. none found for the integrity reason text | U4 |
| New test files | `yaml-subset.test.mjs`, `pnpm-lock.test.mjs`, and `yarn-berry.test.mjs`. The root `npm test` glob `src/scanner/test/**/*.test.mjs` picks them up | U1, U2, U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/yaml-subset.mjs | new | U1 |
| src/scanner/lib/pnpm-lock.mjs | new | U2 |
| src/scanner/lib/ecosystems.mjs | 41e0034 | U2 |
| src/scanner/lib/yarn-berry.mjs | new | U3 |
| src/scanner/lib/yarn-lock.mjs | 41e0034 | U3 |
| src/scanner/lib/score.mjs | 07484fc | U4 |
| src/scanner/lib/checks/registry-identity.mjs | 07484fc | U4 |
| src/scanner/test/scan.test.mjs | 41e0034 | U2 |
| src/scanner/test/yarn-lock.test.mjs | 41e0034 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/yaml-subset.mjs, src/scanner/test/yaml-subset.test.mjs | 1 | | none |
| U4 | none | src/scanner/lib/score.mjs, src/scanner/test/score.test.mjs, src/scanner/test/registry-identity.test.mjs | 1 | | none |
| U2 | U1 | src/scanner/lib/pnpm-lock.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/pnpm-lock.test.mjs, src/scanner/test/ecosystems.test.mjs, src/scanner/test/lockfile-search.test.mjs, src/scanner/test/scan.test.mjs | 2 | Needs the U1 reader | none |
| U3 | U2 | src/scanner/lib/yarn-berry.mjs, src/scanner/lib/yarn-lock.mjs, src/scanner/test/yarn-berry.test.mjs, src/scanner/test/yarn-lock.test.mjs, src/scanner/test/scan.test.mjs | 3 | Shares `scan.test.mjs` with U2 | none |
| U5 living docs | U3, U4 | docs/lockfile-forms.md, docs/usage.md, docs/architecture-overview.md, docs/policy-checks.md, README.md, src/scanner/component.yml | 4 | Documents the finished parsers | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-026 | pnpm and Yarn write no YAML outside the subset | The lockfile reads as unread with a line number, and the run exits 4 |
| A-027 | A Yarn 2+ resolution always reads `name@protocol:reference` | A record takes a wrong name, and the lockfile may read as unread |

## Open Questions

None.
