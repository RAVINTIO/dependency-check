# Execution Plan - ruby

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000039-ruby
**Version:** 0.21.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-080-bundler-lockfiles.md](requirements/req-080-bundler-lockfiles.md) | `Gemfile.lock` parses into gem records |
| [req-081-ruby-checks.md](requirements/req-081-ruby-checks.md) | OSV, hash, and SBOM results for gems |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-087 | Reliability | Stability | Every 0.20.0 form keeps its packages and flags | The existing suite passes |
| NFR-088 | Security | Fail closed | A spec line the parser cannot read raises a lockfile error with its line | Test reads one |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path} | One lockfile or manifest, raw media type (consumed) | Lockfile read |
| POST | https://api.osv.dev/v1/querybatch | Advisory ids per package, now with ecosystem `RubyGems` (consumed) | Ruby checks |

## Data Model Summary

The `ecosystem` field gains the value `gem`. The data contract moves to 1.10.0. The change is additive.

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
| New lockfile name | `src/scanner/test/ecosystems.test.mjs:24` lists every name | U1 |
| New lockfile name | `src/scanner/test/scan.test.mjs` counts one search skip per name | U1 |
| Served list derives from adapters | `gemfile-lock.test.mjs` compares the list with every adapter | none found |
| New test file | `gemfile-lock.test.mjs`. The root `npm test` glob picks it up | U1, U2 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/gemfile-lock.mjs | new | U1 |
| src/scanner/lib/ecosystems.mjs | 642e10a | U1 |
| src/scanner/test/ecosystems.test.mjs | 642e10a | U1 |
| src/scanner/test/scan.test.mjs | 642e10a | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/gemfile-lock.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/gemfile-lock.test.mjs, src/scanner/test/ecosystems.test.mjs, src/scanner/test/scan.test.mjs | 1 | U2 reads its records | none |
| U2 | U1 | src/scanner/test/gemfile-lock.test.mjs | 2 | Shares a test file with U1 | none |
| U3 living docs | U2 | docs/ruby-gems.md, docs/checks.md, docs/architecture-overview.md, docs/decisions-index.md, README.md | 3 | Documents U1 and U2 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-032 | A gem version holds no `-` | A version reads short |

## Open Questions

None.
