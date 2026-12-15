# Execution Plan - pub-hex-reputation

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000078-pub-hex-reputation
**Version:** 0.58.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-139-pub-hex-reputation.md](requirements/req-139-pub-hex-reputation.md) | pub and Hex packages take registry identity checks, and Hex packages take reputation checks |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-161 | Performance | Young only | Hex download and dependent reads only for packages created in the last 365 days | Test that counts requests |
| NFR-162 | Reliability | Stability | Every 0.57.0 form keeps its packages, findings, decisions, and notes | The existing suite passes |

## API Summary

The scanner exposes no HTTP API.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `https://pub.dev/api/packages/{name}` | Version archive hashes (consumed) | Dart and Elixir reputation |
| GET | `https://hex.pm/api/packages/{name}/releases/{version}` | Release checksum (consumed) | Dart and Elixir reputation |
| GET | `https://hex.pm/api/packages/{name}` | Age and weekly downloads (consumed) | Dart and Elixir reputation |
| GET | `https://hex.pm/api/packages?search=depends:hexpm:{name}` | Dependents (consumed) | Dart and Elixir reputation |

## Data Model Summary

No schema change. pub and Hex records gain registry identity findings, and Hex records gain reputation findings. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    L[pubspec.lock and mix.lock records] --> I[registry identity check]
    L --> R[reputation check]
    I --> D[registry-data clients]
    R --> D
    D -->|GET| X[pub.dev and hex.pm]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| The identity check serves pub and Hex | Scan tests with `pubspec.lock` or `mix.lock` fixtures may gain registry reads | U1 |
| New test file | `pub-hex-registry.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/ecosystems.mjs | a7c8fe2 | U1 |
| src/scanner/lib/registry-data.mjs | a7c8fe2 | U1 |
| src/scanner/test/pub-hex-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/registry-data.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/pub-hex-registry.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/dart-packages.md, docs/elixir-packages.md, docs/checks.md, docs/reputation-checks.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-069 | hex.pm keeps `downloads.week` in the package record | A Hex package gets no reputation finding |

## Open Questions

None.
