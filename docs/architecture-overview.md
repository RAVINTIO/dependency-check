# Architecture Overview

> This doc describes the system as it is. Its manifest in `docs/manifest/` fixes its scope.

## System Summary

Dependency Check is a local CLI for a repo owner. It lists every GitHub repo that the owner's token can reach. It reads every lockfile in each repo through one adapter per ecosystem. It can also scan one local folder. It looks up known advisories for each package version in OSV. It scores each package version and writes an auditable allow, warn, or block decision.

## Components

| Component | Type | Purpose | Status |
|-----------|------|---------|--------|
| scanner | component-pack (CLI) | Finds repos, scores package versions, and writes scan reports | active |

## Communication Patterns

```mermaid
flowchart LR
    CLI[scanner CLI] -->|HTTPS GET| GH[GitHub REST API]
    CLI -->|HTTPS POST and GET| OSV[OSV API]
    CLI -->|HTTPS GET| EPSS[FIRST EPSS API]
    CLI -->|HTTPS GET| KEV[CISA KEV file on GitHub]
    CLI -->|HTTPS GET| NPM[npm registry]
    CLI -->|HTTPS GET| TOP[npm-high-impact file on GitHub]
    CLI -->|write| R[scan report files]
```

## Data Ownership

| Data Store | Owner | Consumers |
|------------|-------|-----------|
| Scan report files (`scan-{timestamp}.json` and `.md`) | scanner | the repo owner |

## External Dependencies

| Dependency | Type | Components That Use It |
|-----------|------|----------------------|
| GitHub REST API | API | scanner |
| OSV API | API | scanner |
| FIRST EPSS API | API | scanner |
| CISA KEV catalogue on GitHub | file feed | scanner |
| npm registry | API | scanner |
| npm-high-impact file on GitHub | file feed | scanner |
| `tsc` in CI | type checker | scanner |
| `.github/CODEOWNERS` | code owner review | repo |
| `build-log-check.mjs` shared RED rule | pipeline check | pack |

## Key Architectural Decisions

| ADR | Decision |
|-----|----------|
| ADR-0001 | The roadmap ships a walking skeleton first, and each later feature adds one check group. |
| ADR-0002 | The scanner runs on Node.js 22 with zero runtime dependencies. |
| ADR-0003 | The scanner owns the scan report files and writes each one through a temporary file and a rename. |
| ADR-0004 | Checks are plug-ins. A `block` finding forces `block`, and the score decides `warn` or `allow`. |
| ADR-0005 | OSV is the advisory source, with a fixed severity policy and a warning when OSV fails. |
| ADR-0006 | Each advisory finding carries an optional `advisory` object. The report `schemaVersion` stays 1. |
| ADR-0007 | EPSS and the CISA KEV list weight each advisory. A KEV listing blocks. |
| ADR-0008 | The `advisory` object gains `cves`, `epss`, `kev`, and `breakingFix`. |
| ADR-0009 | Bug-hunt rounds run first. |
| ADR-0010 | Duplicate lockfile entries merge, and an odd or oversized lockfile skips its repo. A `0.0.x` patch fix counts as breaking. |
| ADR-0011 | A 429 or a secondary GitHub rate limit exits 3. A withdrawn OSV record drops only itself, and the repo keeps its other advisories. |
| ADR-0012 | Points and scores stay in 0 to 100, and a failed check becomes a finding. |
| ADR-0013 | Report files get mode 0600. |
| ADR-0014 | A late rate limit keeps its partial report. The parser checks each name and version. One package version gets one decision per run. |
| ADR-0015 | The scanner checks each version's existence, hash, tarball URL, and age in the npm registry. |
| ADR-0016 | A name one edit from a popular package warns. A private-host name warns if its public namesake differs. |
| ADR-0017 | The scanner verifies npm provenance against an embedded Sigstore trust root. A failed check blocks. |
| ADR-0018 | The scanner compares a verified tarball with its source commit. |
| ADR-0019 | A deprecated version or an archived repo warns. An idle repo, a sole maintainer, and a low Scorecard add points. deps.dev serves the Scorecard. |
| ADR-0020 | The scanner compares each version with its previous release. An added install script warns, and 4 weaker signs add points. |
| ADR-0021 | A release that adds a child process, dynamic code, or obfuscation warns. |
| ADR-0022 | Download spikes and unused popularity on young packages add points. |
| ADR-0023 | Licence tiers and a CycloneDX SBOM per scanned repo. |
| ADR-0024 | Unused dependencies add points. Dev-only advisories weigh half. |
| ADR-0025 | One ecosystem per feature. |
| ADR-0026 | One adapter per ecosystem. An unread lockfile exits 4. |
| ADR-0027 | npm 6 and Yarn 1 take flags from `package.json`. |
| ADR-0028 | A YAML reader reads pnpm and Yarn 2+ lockfiles. |
| ADR-0029 | pnpm 11 maps onto pnpm 9 rules. |
| ADR-0030 to ADR-0101 | Yarn workspaces, adapters and checks for PyPI, Go, crates.io, RubyGems, Packagist, NuGet, Maven, sbt, Swift, Pub, Actions, Hex, CRAN, Bioconductor, Hackage, Conan, vcpkg. |
