---
title: "Feature Brief - scan-skeleton"
summary: "The walking skeleton: repo discovery, npm lockfile parsing, scoring, and an auditable decision per dependency version."
status: "approved"
version: "0.1.0"
---
# Feature Brief - scan-skeleton

**Feature ID:** 0000001-scan-skeleton

## Business Goal

The repo owner has no single view of the npm packages that their repos depend on across organisations. This skeleton finds every repo the token can reach and reads each npm lockfile. It writes one allow, warn, or block decision per package version, with the checks that fired.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Repo discovery | As a repo owner, I list every repo across my organisations, so that no repo escapes the scan | must-have | 1 |
| Lockfile inventory | As a repo owner, I see every direct and transitive npm package version per repo, so that each version gets its own score | must-have | 1 |
| Decision and audit | As a repo owner, I get allow, warn, or block per package version with the checks that fired, so that each decision is auditable | must-have | 1 |
| Scan CLI | As a repo owner, I run one command for the whole scan, so that I can repeat it on demand | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All four | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | new | Discovers repos, parses lockfiles, runs checks, scores, and writes reports |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files (`{out}/scan-{timestamp}.json` and `.md`) | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /user/repos`, `GET /repos/{owner}/{repo}/contents/{path}` |

## Stack

| Concern | Decision |
|---------|----------|
| Language | JavaScript (ESM) with JSDoc types |
| Runtime | Node.js 22 |
| Framework | none |
| Frontend | none |
| Database | none |
| ORM | none |
| Testing | `node:test` |
| IaC | none |
| Cloud | none |
| Compute | local CLI |
| CI | GitHub Actions |
| Build target | local |

## Scope Boundaries

### In Scope
- Repo discovery through `GET /user/repos` with owner, collaborator, and organisation-member affiliation, paged at 100.
- Lockfile fetch of root `package-lock.json` on the default branch, and local scan of a folder.
- Parsing of lockfile v2 and v3 `packages` entries, with direct flag and depth.
- A check interface, one check (`integrity-missing`), a risk score, and the decision rule.
- JSON and Markdown reports that record each check that fired and its reason.

### Out of Scope
- Every check in north-star areas 1 to 7 other than `integrity-missing`. Roadmap rows 2 to 12 add them.
- Other ecosystems and nested `package-lock.json` files in monorepos.
- A web UI and scheduled runs.

### Deferred
- Lockfile v1 (`dependencies` tree only). Blocks scans of repos still on npm 6 until a later row adds it.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Throughput | Score 1,000 lockfile packages in under 2 seconds | `node:test` timing test on a generated fixture |
| Resilience | Each GitHub call times out after 30 seconds | Unit test with a stalled fake `fetch` |
| Security | The token never appears in output or logs | Test asserts reports and stderr omit the token value |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies.
- The token comes only from `GITHUB_TOKEN`.

### Assumptions
- Repos keep their npm lockfile at the root. Impact if wrong: nested lockfiles go unscanned until a later row.

## Scenario Paths

**Happy path:**

> The owner runs `dependency-check scan --out reports`. The CLI lists repos, scores every lockfile package, and writes a JSON and Markdown report with a decision per version.

**First-run path:**

> No output folder exists. The CLI creates it and writes the first report. The run needs no prior state.

**Error / sad path:**

> The token is missing or GitHub returns 401. The CLI exits 2 with a plain message. A repo without a lockfile or with an unparseable one appears in the report as skipped with the reason, and the scan goes on.

**Cross-session continuity:**

> Each run writes new timestamped files, written to a temporary name and renamed, so an interrupted run leaves no partial report. A rerun repeats the scan.

## Acceptance Criteria

- [ ] AC-1: Discovery follows every page of `GET /user/repos` and returns each repo once, archived repos included and flagged.
- [ ] AC-2: The parser returns name, version, integrity, direct flag, dev flag, and depth for every `packages` entry of a v2 or v3 lockfile.
- [ ] AC-3: A package version with no `integrity` gets a `warn` from `integrity-missing`. A version with no findings gets `allow`.
- [ ] AC-4: Any `block` finding yields `block`. A score at or above the warn threshold yields `warn`.
- [ ] AC-5: The JSON report lists each repo, each package version, its score, decision, and every finding with check id and reason.
- [ ] AC-6: A repo with no lockfile or an invalid one appears as skipped with a reason, and the scan continues.
- [ ] AC-7: With no token the CLI exits 2 and names `GITHUB_TOKEN`. The token never appears in any output.
