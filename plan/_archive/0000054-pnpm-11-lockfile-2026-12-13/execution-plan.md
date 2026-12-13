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
| [req-072-pnpm-11.md](requirements/req-072-pnpm-11.md) | pnpm 11 lockfiles parse through the 9.x rules |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-077 | Performance | Calls | No extra contents call | Test scans a folder with no `package.json` |
| NFR-078 | Reliability | Stability | Every 0.16.0 lockfile form keeps its packages and flags | The existing suite passes |
| NFR-079 | Security | Fail closed | A catalog miss adds no root and marks no package dev | Test reads one |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path} | One lockfile or `package.json`, raw media type (consumed) | Manifest read |

## Data Model Summary

No report field changes. The data contract stays at 1.6.0.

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
| Version 13.x parses | `src/scanner/test/pnpm-lock.test.mjs:325` expects version 13.0 to fail | U1 |
| New test cases | `pnpm-lock.test.mjs` gains cases. The root `npm test` glob picks them up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/pnpm-lock.mjs | af8e875 | U1 |
| src/scanner/test/pnpm-lock.test.mjs | af8e875 | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/pnpm-lock.mjs, src/scanner/test/pnpm-lock.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/lockfile-forms.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-028 | pnpm 11 keeps one entry per `name@version` with no peer suffix | Two peer variants merge into one record |

## Open Questions

None.
