---
title: "Feature Brief - rubygems-content"
summary: "The scanner reads extconf.rb and rubygems_plugin.rb files of young gems and blocks install downloads."
status: "approved"
version: "0.96.0"
---
# Feature Brief - rubygems-content

**Feature ID:** 0000124-rubygems-content

## Business Goal

Behaviour-based malware detection, item 6, RubyGems half: content signals (ADR-0103, ADR-0107).

## Features

| Feature | User Stories | Priority | Wave |
|---------|-------------|----------|------|
| RubyGems content signals | As a maintainer, I see a block when a young gem downloads and runs code from `extconf.rb` or a plugin, so it never runs. | must-have | 1 |

## Waves

| Wave | Features Included | Ships When |
|------|-------------------|------------|
| 1 | RubyGems content signals | Every acceptance criterion passes |

## Target Architecture

### Components

| Component | Type | New or Existing | Responsibility |
|-----------|------|-----------------|---------------|
| scanner | content signals, gem archive, registry identity | changed | Read `.gem` files of young gems, find install downloads, and block |

### Data Ownership

| Data Store | Owner Component | Shared With |
|------------|----------------|-------------|
| none | - | - |

### Integration Points

| From | To | Method | Contract |
|------|-----|--------|----------|
| check | RubyGems | HTTPS | Versions JSON and `.gem` files on `rubygems.org` |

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
- The Ruby forms in `downloadsAndRuns`, the gem archive reader, the young gem block, benchmark samples, tests, and docs.

### Out of Scope
- Gems 30 days old or older (ADR-0107).

### Deferred
- None.

## Non-Functional Requirements

| NFR | Target | Measurement |
|-----|--------|-------------|
| Precision | 1 on the corpus | Benchmark floor |
| Recall | 1 on the corpus | Benchmark floor |

## Constraints and Assumptions

### Constraints
- Zero dependencies (ADR-0002). No package code runs.

### Assumptions
- A hostile gem ships the payload in its `.gem` file. Impact if wrong: a payload fetched later passes.

## Scenario Paths

**Happy path:**

> A 3-day-old gem ships an `extconf.rb` that pipes `curl` to `bash`. The scan blocks the version.

**First-run path:**

> No setup changes. The check reads the release files on the first scan.

**Error / sad path:**

> The `.gem` download fails or its hash differs. The check gives an info finding and no block.

**Cross-session continuity:**

> The docs and ADR-0107 record the rule and its score.

## Acceptance Criteria

- [ ] AC-1: `downloadsAndRuns` is true for `eval` of a body from `Net::HTTP.get` or `URI.open`. A plugin that registers a command gives false.
- [ ] AC-2: The gem reader verifies the `sha256` and lists each `extconf.rb` and `rubygems_plugin.rb` in `data.tar.gz` that downloads and runs code.
- [ ] AC-3: The identity check blocks a gem version whose package is under 30 days old and whose `.gem` hits. An older gem reads no file, and a failed read gives an info finding.
- [ ] AC-4: The benchmark scores `install-download` at precision 1 and recall 1 with the new samples.
