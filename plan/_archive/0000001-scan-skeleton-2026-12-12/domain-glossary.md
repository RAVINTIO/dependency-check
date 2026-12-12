---
title: "Domain Glossary - scan-skeleton"
summary: "Definitions of domain terms used within this feature."
status: "active"
version: "0.1.0"
---
# Domain Glossary - scan-skeleton

**Feature:** 0000001-scan-skeleton
**Version:** 0.1.0

## Terms

| Term | Definition | Aliases | Used In |
|------|-----------|---------|---------|
| Package version | One `name` and `version` pair from a lockfile entry. The unit the scanner scores. | dependency | scanner |
| Direct | A package version at depth 1 that the root entry lists | top-level | scanner |
| Depth | The count of `node_modules/` segments in a lockfile path | none | scanner |
| Check | A plug-in with an `id` and a `run` function that returns findings for one package version | rule | scanner |
| Finding | One check result with check id, severity, points, and reason | signal | scanner |
| Severity | `info`, `warn`, or `block` on a finding | none | scanner |
| Score | The sum of finding points for one package version, capped at 100 | risk score | scanner |
| Decision | `allow`, `warn`, or `block` for one package version | verdict | scanner |
| Warn threshold | The score at or above which the decision is `warn` | none | scanner |
| Skipped repo | A repo with no lockfile or an invalid one, listed with its reason | none | scanner |
| Scan report | The JSON and Markdown files that one run writes | report | scanner |
