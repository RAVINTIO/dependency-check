---
title: "Feature Brief - source-diff"
summary: "Compare the published tarball of each version with verified provenance against its source commit, and warn on files injected beside the source."
status: "approved"
version: "0.7.0"
---
# Feature Brief - source-diff

**Feature ID:** 0000033-source-diff

## Business Goal

An attacker with a publish token, or a compromised build step, can add a file to the tarball that the repo never held. Verified provenance names the exact source commit. This row compares the tarball with that commit and warns on files that appear only in the tarball.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Tarball reader | As a repo owner, I get each verified version's tarball read once per scan, so that its files can be compared | must-have | 1 |
| Source tree | As a repo owner, I get the file list of the source commit once per scan, so that the scanner can compare it | must-have | 1 |
| Source diff | As a repo owner, I see a warn for tarball files absent from the source, so that I catch an injected file | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | All three | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Adds the tarball reader, the source tree client, and the `source-diff` check |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Scan report files | scanner | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| scanner | npm registry | HTTPS | `GET /{name}/-/{file}-{version}.tgz` |
| scanner | GitHub REST API | HTTPS | `GET /repos/{owner}/{repo}/git/trees/{sha}?recursive=1` and `GET /repos/{owner}/{repo}/contents/{path}?ref={sha}` |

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
- A tarball reader that downloads, checks the hash of, unzips, and lists each verified version's tarball.
- A source tree client for the commit that the provenance certificate names.
- A rule that warns on tarball files absent from the source, beside source files or at the root.
- A `--no-source-diff` flag that skips the downloads.

### Out of Scope
- File content comparison. The diff compares paths only.
- Versions without verified provenance, as they name no trusted commit.
- Source hosts other than GitHub.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Call count | One tarball and one tree call per verified version and commit, at most 4 tarballs at once | Test counts fake fetch calls |
| Size | A tarball over 64 MB, or over 256 MB unzipped, fails without a full read | Test with oversized input |
| Token isolation | The GitHub token goes to the GitHub API only, never to the registry | Test inspects every request |
| Safety | Tarball paths never touch the disk | Code review and a test with `../` paths |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).
- Reasons carry constants and counts only, as tarball paths are attacker text.

### Assumptions
- Build output sits in folders that the source never holds, such as `dist/`. Impact if wrong: a build that writes beside the source warns with 40 points.

## Scenario Paths

**Happy path:**

> The owner runs a scan. For each verified version, the scanner reads the tarball and the source tree once. A file beside source files that the commit lacks warns.

**First-run path:**

> The caches start empty in every run. No state persists between runs.

**Error / sad path:**

> A download or tree call fails. The version gets one info finding, and the scan goes on.

**Cross-session continuity:**

> Tarballs and trees live in memory only. A rerun repeats the calls.

## Acceptance Criteria

- [ ] AC-1: The reader lists the files of a real tarball, and rejects one whose sha512 differs from the lockfile.
- [ ] AC-2: The tree client lists the paths at a commit, and reports a truncated tree as a failure.
- [ ] AC-3: A tarball file absent from the source, in a folder the source holds, gives a `warn` finding worth 40 points.
- [ ] AC-4: A root-level script absent from the source gives the same `warn` finding when the source root holds scripts of its extension.
- [ ] AC-5: Build output folders, type declarations, source maps, and npm's own files give no finding.
- [ ] AC-6: A version without verified provenance sends no tarball or tree call.
- [ ] AC-7: A failed download or tree call adds one 0-point info finding, and the scan goes on.
