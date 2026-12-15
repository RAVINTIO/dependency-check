# Execution Plan - private-registry-hosts

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000072-private-registry-hosts
**Version:** 0.52.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-133-private-registry-hosts.md](requirements/req-133-private-registry-hosts.md) | Private pub and Hex entries skip public lookups |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-149 | Security | No leak | A private entry sends no request to pub.dev or hex.pm | Test with a fetch that fails the test |
| NFR-150 | Reliability | Stability | Every 0.51.0 form keeps its packages, findings, decisions, and notes | The existing suite passes |

## API Summary

The scanner exposes no HTTP API and adds no network call.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `https://pub.dev/api/packages/{name}` and `https://hex.pm/api/packages/{name}` | Public release data (consumed), skipped for private entries | Private registry hosts |

## Data Model Summary

No schema change. Private pub and Hex records gain a `resolved` value. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    L[pubspec.lock or mix.lock] -->|text| P[parser]
    P -->|records with resolved| C[pub and Hex clients]
    C -->|public entries only| R[pub.dev or hex.pm]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Parsers set `resolved` for private entries | `src/scanner/test/pubspec-lock.test.mjs` and `mix-lock.test.mjs` compare whole records. Their fixtures use pub.dev and `hexpm`, so their records stay the same | U1 |
| New test file | `private-registry.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/pubspec-lock.mjs | 826551b | U1 |
| src/scanner/lib/mix-lock.mjs | 3034522 | U1 |
| src/scanner/test/private-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/pubspec-lock.mjs, src/scanner/lib/mix-lock.mjs, src/scanner/test/private-registry.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/dart-packages.md, docs/elixir-packages.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-063 | A pub.dev mirror uses its own host | A mirror entry skips the public data |

## Open Questions

None.
