# Execution Plan - packagist-nuget-reputation

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000077-packagist-nuget-reputation
**Version:** 0.57.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-138-packagist-nuget-reputation.md](requirements/req-138-packagist-nuget-reputation.md) | Composer and NuGet packages take registry identity checks, and Packagist packages take reputation checks |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-159 | Performance | Young only | Packagist download reads only for packages created in the last 365 days | Test that counts requests |
| NFR-160 | Reliability | Stability | Every 0.56.0 form keeps its packages, findings, decisions, and notes | The existing suite passes |

## API Summary

The scanner exposes no HTTP API.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | `https://repo.packagist.org/p2/{name}.json` | Version dist URLs (consumed) | PHP and .NET reputation |
| GET | `https://packagist.org/packages/{name}.json` | Age and dependents (consumed) | PHP and .NET reputation |
| GET | `https://packagist.org/packages/{name}/stats/all.json?average=daily` | Daily downloads (consumed) | PHP and .NET reputation |
| GET | `https://api.nuget.org/v3/registration5-semver1/{id}/{version}.json` | Catalog link (consumed) | PHP and .NET reputation |
| GET | Catalog entry under `https://api.nuget.org/v3/catalog0/` | Package hash (consumed) | PHP and .NET reputation |

## Data Model Summary

No schema change. Composer and NuGet records gain registry identity findings, and Packagist records gain reputation findings. Composer records gain an internal `registry` field that the report omits. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    L[composer.lock and packages.lock.json records] --> I[registry identity check]
    L --> R[reputation check]
    I --> D[registry-data clients]
    R --> D
    D -->|GET| X[Packagist and NuGet]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| The identity check serves Composer and NuGet | Scan tests with `composer.lock` or `packages.lock.json` fixtures may gain registry reads | U1 |
| The Composer parser adds a `registry` field | `src/scanner/test/composer-lock.test.mjs` compares records field by field. A whole-record compare would change | U1 |
| New test file | `packagist-nuget-registry.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/ecosystems.mjs | ac3b6c9 | U1 |
| src/scanner/lib/registry-data.mjs | ac3b6c9 | U1 |
| src/scanner/lib/checks/registry-identity.mjs | ac3b6c9 | U1 |
| src/scanner/lib/composer-lock.mjs | a791e77 | U1 |
| src/scanner/test/packagist-nuget-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/registry-data.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/lib/composer-lock.mjs, src/scanner/lib/checks/registry-identity.mjs, src/scanner/test/packagist-nuget-registry.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/php-packages.md, docs/dotnet-packages.md, docs/checks.md, docs/reputation-checks.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-068 | Packagist keeps the minified `p2` format, where a version repeats only changed keys | A Packagist entry gets an `info` finding |

## Open Questions

None.
