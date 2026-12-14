# Execution Plan - cpp-inventory

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000051-cpp-inventory
**Version:** 0.33.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-104-cpp-inventory.md](requirements/req-104-cpp-inventory.md) | Conan and vcpkg files parse into package records |
| [req-105-cpp-licence-upkeep.md](requirements/req-105-cpp-licence-upkeep.md) | Licence and maintenance checks serve C++ packages |
| [req-106-not-assessed-mark.md](requirements/req-106-not-assessed-mark.md) | Each C++ package carries a not-assessed finding |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-111 | Reliability | Stability | Every 0.32.0 form keeps its packages, findings, and decisions | The existing suite passes |
| NFR-112 | Security | Fail closed | A Conan ref or vcpkg entry in an unknown form raises a lockfile error | Test reads one |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://api.github.com/repos/{owner}/{repo}/contents/{path} | One lockfile or manifest, raw media type (consumed) | Lockfile read |
| GET | https://raw.githubusercontent.com/conan-io/conan-center-index/master/recipes/{name}/config.yml | Recipe folder per version (consumed) | Port metadata |
| GET | https://raw.githubusercontent.com/conan-io/conan-center-index/master/recipes/{name}/{folder}/conanfile.py | Recipe licence and homepage (consumed) | Port metadata |
| GET | https://raw.githubusercontent.com/microsoft/vcpkg/master/ports/{name}/vcpkg.json | Port licence and homepage (consumed) | Port metadata |
| GET | https://api.deps.dev/v3/projects/{id} | Scorecard of a GitHub homepage (consumed) | Maintenance |

## Data Model Summary

The `ecosystem` field gains the values `conan` and `vcpkg`. Findings gain the check id `vulnerability-not-assessed`. The data contract moves to 1.20.0. The change is additive.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API: trees, lockfiles, manifests]
    CLI -->|HTTPS GET| RAW[raw.githubusercontent.com: recipes and ports]
    CLI -->|HTTPS GET| DD[deps.dev]
    CLI -->|HTTPS GET| NPM[npm registry and other feeds]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| New lockfile name | `src/scanner/test/ecosystems.test.mjs:24` lists every name | U1 |
| New lockfile name | `src/scanner/test/scan.test.mjs` counts one search skip per name | U1 |
| Check serves more ecosystems | `src/scanner/test/ecosystems.test.mjs:65` maps each check file to its list | U2 |
| Adapter with no OSV ecosystem | `src/scanner/test/cargo-lock.test.mjs:111` expects every adapter in the vulnerability check. Found by the full suite, not the P1 scan | U1 |
| Default check added | `src/scanner/test/score.test.mjs:23` lists the default checks | U3 |
| New test file | `cpp-inventory.test.mjs`. The root `npm test` glob picks it up | U1, U2, U3 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/cpp-manifests.mjs | new | U1 |
| src/scanner/lib/cpp-ports.mjs | new | U2 |
| src/scanner/lib/ecosystems.mjs | 65b3889 | U1 |
| src/scanner/lib/score.mjs | 65b3889 | U3 |
| src/scanner/lib/scan.mjs | 65b3889 | U2 |
| src/scanner/lib/checks/licence.mjs | 65b3889 | U2 |
| src/scanner/lib/checks/maintenance-health.mjs | 65b3889 | U2 |
| src/scanner/test/ecosystems.test.mjs | 65b3889 | U1, U2 |
| src/scanner/test/scan.test.mjs | 65b3889 | U1 |
| src/scanner/test/score.test.mjs | 65b3889 | U3 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/cpp-manifests.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/cpp-inventory.test.mjs, src/scanner/test/ecosystems.test.mjs, src/scanner/test/scan.test.mjs | 1 | U2 and U3 read its records | none |
| U2 | U1 | src/scanner/lib/cpp-ports.mjs, src/scanner/lib/scan.mjs, src/scanner/lib/checks/licence.mjs, src/scanner/lib/checks/maintenance-health.mjs, src/scanner/test/cpp-inventory.test.mjs | 2 | Shares a test file with U1 | none |
| U3 | U2 | src/scanner/lib/score.mjs, src/scanner/test/score.test.mjs, src/scanner/test/cpp-inventory.test.mjs | 3 | Shares a test file with U2 | none |
| U4 living docs | U3 | docs/cpp-packages.md, docs/checks.md, docs/licence-checks.md, docs/maintenance-checks.md, docs/usage.md, docs/architecture-overview.md, docs/decisions-index.md, README.md | 4 | Documents U1 to U3 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-044 | ConanCenter and the vcpkg repo keep their recipe paths | The licence check reports no licence declared |

## Open Questions

None.
