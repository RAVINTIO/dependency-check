# Execution Plan - depsdev-reputation

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000079-depsdev-reputation
**Version:** 0.59.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-140-depsdev-reputation.md](requirements/req-140-depsdev-reputation.md) | PyPI, Maven, and NuGet packages take a reputation check from deps.dev dependents |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-163 | Performance | Young only | Dependent reads only for packages first published in the last 365 days | Test that counts requests |
| NFR-164 | Reliability | Stability | Every 0.58.0 form keeps its packages, findings, decisions, and notes | The existing suite passes |

## API Summary

The scanner exposes no HTTP API.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `https://api.deps.dev/v3/systems/{system}/packages/{name}` | Publish times (consumed) | deps.dev reputation |
| GET | `https://api.deps.dev/v3alpha/systems/{system}/packages/{name}/versions/{version}:dependents` | Dependents (consumed) | deps.dev reputation |

## Data Model Summary

No schema change. PyPI, Maven, and NuGet records gain reputation findings. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    L[PyPI, Maven, and NuGet records] --> R[reputation check]
    R --> D[deps.dev stats client]
    D -->|GET| X[deps.dev]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| The reputation check serves PyPI, Maven, and NuGet | Scan tests with Python, Maven, or NuGet fixtures may gain deps.dev reads | U1 |
| New test file | `depsdev-reputation.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/ecosystems.mjs | 8b0947b | U1 |
| src/scanner/lib/registry-data.mjs | 8b0947b | U1 |
| src/scanner/lib/checks/reputation.mjs | 8b0947b | U1 |
| src/scanner/test/depsdev-reputation.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/registry-data.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/lib/checks/reputation.mjs, src/scanner/test/depsdev-reputation.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/python-lockfiles.md, docs/java-maven.md, docs/dotnet-packages.md, docs/reputation-checks.md, docs/checks.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-070 | deps.dev keeps the `:dependents` call in its v3alpha API | A package gets no reputation finding |

## Open Questions

None.
