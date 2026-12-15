# Execution Plan - ruby-registry-checks

> Every requirement must be traceable to a user story or acceptance criterion.

**Feature:** 0000058-ruby-registry-checks
**Version:** 0.43.0
**Status:** active

## Active Skills

| Skill | Scope | Purpose |
|-------|-------|---------|
| ravintio-implement | plan | TDD loop for each requirement |

## Functional Requirements Directory

| File | Requirement |
|------|------------|
| [req-123-ruby-checks.md](requirements/req-123-ruby-checks.md) | The licence and maintenance checks serve gems |

## Non-Functional Requirements

| ID | Category | Requirement | Target | Measurement |
|----|----------|------------|--------|-------------|
| NFR-131 | Performance | Reads | At most one RubyGems read per gem version per scan | Test counts fetch calls |
| NFR-132 | Reliability | Stability | Every 0.42.0 form keeps its packages, findings, and decisions | The existing suite passes |

## API Summary

The scanner exposes no HTTP API. It consumes these.

| Method | Path | Description | Feature |
|--------|------|-------------|---------|
| GET | https://rubygems.org/api/v2/rubygems/{name}/versions/{version}.json | RubyGems version data (consumed) | Ruby checks |

## Data Model Summary

No schema change. Gems gain findings of existing kinds. The data contract stays 1.21.0.

## Component Interactions

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| RG[RubyGems API]
    CLI -->|HTTPS GET| DD[deps.dev Scorecard]
    CLI -->|write| R[scan report and SBOM files]
```

## Test impact

| Cause | Test | Unit |
|-------|------|------|
| Checks gain Gem | `src/scanner/test/ecosystems.test.mjs:65` names the list, which keeps its name. No edit | U1 |
| Maintenance reads `yanked` before `found` | `src/scanner/test/pypi-registry.test.mjs` and `go-registry.test.mjs` return `yanked: false` on a 404. No edit | U1 |
| Gem records reach both checks | `src/scanner/test/gemfile-lock.test.mjs:106` and `:108` call neither check. none found | U1 |
| New test file | `ruby-registry.test.mjs`. The root `npm test` glob picks it up | U1 |

## Branch-point reads

| File | Commit read | Unit |
|------|-------------|------|
| src/scanner/lib/rubygems-info.mjs | new | U1 |
| src/scanner/lib/checks/maintenance-health.mjs | e5a16d6 | U1 |
| src/scanner/lib/scan.mjs | 45d7371 | U1 |
| src/scanner/lib/ecosystems.mjs | 45d7371 | U1 |
| src/scanner/test/ruby-registry.test.mjs | new | U1 |

## Concurrency plan

| Unit | Depends on | Writes | Batch | Sequential reason | Shared resources |
|------|-----------|--------|-------|-------------------|------------------|
| U1 | none | src/scanner/lib/rubygems-info.mjs, src/scanner/lib/checks/maintenance-health.mjs, src/scanner/lib/scan.mjs, src/scanner/lib/ecosystems.mjs, src/scanner/test/ruby-registry.test.mjs | 1 | The only code unit | none |
| U2 living docs | U1 | docs/ruby-gems.md, docs/checks.md, docs/licence-checks.md, docs/maintenance-checks.md, docs/usage.md, docs/architecture-overview.md, docs/decisions-index.md | 2 | Documents U1 | none |

## Assumptions

| ID | Assumption | Impact if Wrong |
|----|-----------|----------------|
| A-054 | A gem's `licenses` list offers a choice of licence | A tier may differ |

## Open Questions

None.
