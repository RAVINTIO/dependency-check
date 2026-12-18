---
title: "Feature Brief - malicious-corpus-audit"
summary: "Audit every check against a corpus of known-malicious npm and PyPI packages, and file each miss."
status: "approved"
version: "0.69.0"
---
# Feature Brief - malicious-corpus-audit

**Feature ID:** 0000089-malicious-corpus-audit

## Business Goal

The scanner blocks known malware through OSV advisories. Nobody knows how the other checks fare on new malware before an advisory exists. This row records a corpus of recent OSV malware records, scans it live, and reports which checks fire. Each miss goes to the backlog.

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| Malicious corpus audit | As a maintainer, I rerun the audit and see which checks catch recent malware without its advisory | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | Malicious corpus audit | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | component-pack (CLI) | existing | Holds the corpus recorder, audit script, and tests |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| Corpus fixture | scanner | none |
| Backlog entries | north-star loop | none |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| corpus recorder | osv-vulnerabilities.storage.googleapis.com | HTTPS GET | `{ecosystem}/modified_id.csv` and `{ecosystem}/{id}.json` |
| audit script | every scan host | HTTPS | The default checks, as a scan runs them |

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
- A recorder that takes the 10 newest npm and 5 newest PyPI `MAL-` records with named versions.
- An audit script that scans the corpus live and gives each package's firing checks.
- A pure classifier with an offline test.
- One backlog entry per ecosystem and gap, listing each missed package.

### Out of Scope
- Fixing any miss, which later features pick up from the backlog.
- Other ecosystems, as OSV holds few malware records for them.
- Installing or running any corpus package.

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Safety | The audit never downloads a corpus tarball or runs package code | The audit passes `--no-source-diff` and `--no-capability-diff` |
| Offline suite | The classifier test sends no network read | Test |

## Constraints and Assumptions

### Constraints
- Zero runtime dependencies (ADR-0002).

### Assumptions
- The newest OSV malware records stand for the malware a scan meets before an advisory exists. Impact if wrong: the audit misjudges the gap size.

## Scenario Paths

**Happy path:**

> The maintainer runs the recorder and the audit. The audit prints a table of each package and its firing checks, and lists the misses.

**First-run path:**

> The committed corpus lets the classifier test pass with no recorder run.

**Error / sad path:**

> A live read fails. The recorder exits 1 and leaves the old corpus in place.

**Cross-session continuity:**

> The corpus names its record time, so a later audit can see its age.

## Acceptance Criteria

- [ ] AC-1: The recorder writes a corpus of 10 npm and 5 PyPI `MAL-` records, each with an id, a name, and one malicious version.
- [ ] AC-2: The audit scans the corpus live with every default check. It gives each package its decision and the checks that warn or block, apart from `known-vulnerability`.
- [ ] AC-3: A package that no other check flags counts as a miss. Each miss goes to a backlog entry for its ecosystem and gap.
