---
title: "Feature Brief - policy-reachability"
summary: "Apply a package allowlist, flag direct dependencies that no source file imports, and lower the weight of advisories on dev-only packages."
status: "approved"
version: "0.13.0"
---
# Feature Brief - policy-reachability

**Feature ID:** 0000012-policy-reachability

## Business Goal

A team must apply its own policy to each dependency, drop packages it never uses, and spend review time on advisories that can reach production. North star areas 2 and 7 ask for an approved list, unused-dependency flags, transitive scoring, and reachability.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Source imports | As a repo owner, I see whether the scan read my source imports | must-have | 1 |
| Unused dependencies | As a repo owner, I see points on a direct dependency that no source file imports | must-have | 1 |
| Reachability | As a repo owner, I see a lower weight on an advisory for a dev-only package | must-have | 1 |
| Allowlist | As a repo owner, I allow a package or one version for a run, while blocks still block | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All four | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Adds the import reader, the `unused-dependency` check, the dev-only weight, and the allowlist |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |
| SBOM files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/tarball`, a redirect to the archive |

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
- An import reader for JavaScript and TypeScript source: `import`, `export from`, dynamic `import()`, `require()`, and `require.resolve()`.
- Source from the `--path` folder, or from the GitHub repo archive of the default branch.
- The `unused-dependency` check on direct runtime dependencies, with `importScan` on each scanned repo entry.
- Half weight for an advisory warn on a dev-only package.
- A repeatable `--allow-package NAME` or `NAME@VERSION` flag, and a `--no-imports` flag.

### Out of Scope
- Function-level reachability. OSV npm records carry no function data.
- Imports in other languages, and config files that name plugins.
- State between scans.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Calls | At most 2 GitHub requests per repo for imports, and none with `--no-imports` | Test counts fake fetch calls |
| Token safety | The token goes to the API host only, never to the archive host | Test inspects the archive request headers |
| Size | The reader stops at 64 MB compressed, 256 MB unpacked, and 1 MB per file | Tests with oversized input |
| Noise | An unused dependency alone stays under the warn threshold | Test sums the points |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- Points stay in 0 to 100 (ADR-0012). A check cannot subtract points from another check.

### Assumptions
- Most repos load their runtime packages with static specifiers. Impact if wrong: a dependency loaded by a computed name gets 10 points.

## Scenario Paths

**Happy path:**

> The owner scans a folder. A runtime dependency that no file imports gets 10 points, and an allowed package decides `allow`.

**First-run path:**

> No state persists between runs. Each run reads the source afresh.

**Error / sad path:**

> The archive is too large. The repo entry records the skip, and no package gets an unused finding.

**Cross-session continuity:**

> Each run writes its own report files and never replaces an older one.

## Acceptance Criteria

- [ ] AC-1: A direct runtime dependency that no source file imports gets a `warn` worth 10 points. Dev and `@types` packages never do.
- [ ] AC-2: The reader finds static, dynamic, and `require` imports, and maps a subpath to its package. It skips `node_modules` and files over 1 MB.
- [ ] AC-3: Each scanned repo entry holds `importScan` with the file count, or the skip reason. A skip gives no unused finding.
- [ ] AC-4: A GitHub scan reads the default branch archive. The token never reaches the archive host.
- [ ] AC-5: An advisory warn on a dev-only package carries half its points. A block stays a block.
- [ ] AC-6: `--allow-package` makes a matching package version decide `allow` with an info finding, unless a finding blocks.
- [ ] AC-7: `--no-imports` sends no archive request and reads no source file.
